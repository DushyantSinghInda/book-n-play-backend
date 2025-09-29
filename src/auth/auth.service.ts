import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { Player } from '../modules/user/schemas/player.schema';
import { Manager } from '../modules/user/schemas/manager.schema';

export interface JwtPayload {
  sub: string; // user id
  email?: string;
  mobileNumber: string;
  role: 'player' | 'manager' | 'admin';
  isVerified: boolean;
  jti?: string; // JWT ID for blacklisting
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    mobileNumber: string;
    email?: string;
    role: string;
    isVerified: boolean;
  };
}

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    @InjectModel(Player.name) private playerModel: Model<Player>,
    @InjectModel(Manager.name) private managerModel: Model<Manager>,
  ) { }

  /**
   * Generate JWT token for authenticated user
   */
  async generateToken(user: Player | Manager, jti?: string): Promise<string> {
    const tokenId = jti || crypto.randomUUID();
    const payload: JwtPayload = {
      sub: (user as any)._id.toString(),
      email: user.email,
      mobileNumber: user.mobileNumber,
      role: (user.role as 'player' | 'manager' | 'admin') || 'player',
      isVerified: user.isVerified || false,
      jti: tokenId,
    };

    return this.jwtService.sign(payload);
  }

  /**
   * Generate both access and refresh tokens
   */
  async generateTokenPair(user: any): Promise<{ access_token: string; refresh_token: string }> {
    // Generate access token with shorter expiry
    const jti = crypto.randomUUID();
    const access_token = await this.generateToken(user, jti);

    // Generate refresh token using schema method
    const refresh_token = user.generateRefreshToken();
    await user.save();

    return { access_token, refresh_token };
  }

  /**
   * Validate user credentials (mobile + password)
   */
  async validateUser(mobileNumber: string, password: string): Promise<Player | Manager | null> {
    // First check in players
    let user = await this.playerModel.findOne({ mobileNumber }).select('+password');

    // If not found in players, check in managers
    if (!user) {
      user = await this.managerModel.findOne({ mobileNumber }).select('+password');
    }

    if (user && user.password && await bcrypt.compare(password, user.password)) {
      // Remove password from returned user object
      const { password: _, ...result } = user.toObject();
      return result as Player | Manager;
    }

    return null;
  }

  /**
   * Login user with mobile number and password
   */
  async login(mobileNumber: string, password: string): Promise<LoginResponse> {
    const user = await this.validateUser(mobileNumber, password);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { access_token, refresh_token } = await this.generateTokenPair(user);

    return {
      access_token,
      refresh_token,
      user: {
        id: (user as any)._id.toString(),
        mobileNumber: user.mobileNumber,
        email: user.email,
        role: (user.role as 'player' | 'manager' | 'admin') || 'player',
        isVerified: user.isVerified || false,
      },
    };
  }

  /**
   * Verify JWT token and return user
   */
  async verifyToken(token: string): Promise<JwtPayload> {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  /**
   * Get user by ID from token payload
   */
  async getUserFromToken(payload: JwtPayload): Promise<Player | Manager> {
    // First try to find in players
    let user = await this.playerModel.findById(payload.sub);

    // If not found, try managers
    if (!user) {
      user = await this.managerModel.findById(payload.sub);
    }

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  /**
   * Generate token for OTP verified user (after OTP verification)
   */
  async generateTokenAfterOTP(mobileNumber: string): Promise<LoginResponse> {
    // First check in players
    let user = await this.playerModel.findOne({ mobileNumber });

    // If not found in players, check in managers
    if (!user) {
      user = await this.managerModel.findOne({ mobileNumber });
    }

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const { access_token, refresh_token } = await this.generateTokenPair(user);

    return {
      access_token,
      refresh_token,
      user: {
        id: (user as any)._id.toString(),
        mobileNumber: user.mobileNumber,
        email: user.email,
        role: (user.role as 'player' | 'manager' | 'admin') || 'player',
        isVerified: user.isVerified || false,
      },
    };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refresh_token: string, userId: string): Promise<{ access_token: string; refresh_token: string }> {
    // Find user
    let user = await this.playerModel.findById(userId);
    if (!user) {
      user = await this.managerModel.findById(userId);
    }

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Validate refresh token
    if (!(user as any).validateRefreshToken(refresh_token)) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Generate new token pair
    const { access_token, refresh_token: new_refresh_token } = await this.generateTokenPair(user);

    return { access_token, refresh_token: new_refresh_token };
  }

  /**
   * Logout user and blacklist current token
   */
  async logout(jti: string, userId: string): Promise<{ message: string }> {
    // Find user
    let user = await this.playerModel.findById(userId);
    if (!user) {
      user = await this.managerModel.findById(userId);
    }

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Blacklist the token and revoke refresh token
    (user as any).addBlacklistedToken(jti);
    (user as any).revokeRefreshToken();
    await user.save();

    return { message: 'Logged out successfully' };
  }

  /**
   * Validate token and check if blacklisted
   */
  async validateTokenNotBlacklisted(payload: JwtPayload): Promise<boolean> {
    if (!payload.jti) return true; // Old tokens without JTI are allowed

    const user = await this.getUserFromToken(payload);
    return !(user as any).isTokenBlacklisted(payload.jti);
  }
}