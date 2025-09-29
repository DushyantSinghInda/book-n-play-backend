import { Injectable, ConflictException, UnauthorizedException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Player, PlayerDocument } from './schemas/player.schema';
import {
  CreatePlayerDto,
  UpdatePlayerDto,
  LoginWithOTPDto,
  VerifyOTPDto,
  LoginWithPasswordDto,
  ChangePasswordDto,
  PlayerResponseDto
} from './dto/player.dto';
import { SecurityHelpers, DEFAULT_SECURITY_SETTINGS } from './schemas/security.interface';
import { AuthService } from '../../auth/auth.service';

@Injectable()
export class PlayerService {
  constructor(
    @InjectModel(Player.name) private playerModel: Model<PlayerDocument>,
    private authService: AuthService,
  ) { }

  async create(createPlayerDto: CreatePlayerDto): Promise<PlayerResponseDto> {
    // Check if player already exists
    const existingPlayer = await this.playerModel.findOne({
      $or: [
        { mobileNumber: createPlayerDto.mobileNumber },
        ...(createPlayerDto.email ? [{ email: createPlayerDto.email }] : []),
        ...(createPlayerDto.googleId ? [{ googleId: createPlayerDto.googleId }] : [])
      ]
    });

    if (existingPlayer) {
      if (existingPlayer.mobileNumber === createPlayerDto.mobileNumber) {
        throw new ConflictException('Mobile number already registered');
      }
      if (existingPlayer.email === createPlayerDto.email) {
        throw new ConflictException('Email already registered');
      }
      if (existingPlayer.googleId === createPlayerDto.googleId) {
        throw new ConflictException('Google account already linked');
      }
    }

    // Normalize mobile number
    createPlayerDto.mobileNumber = SecurityHelpers.sanitizePhoneNumber(createPlayerDto.mobileNumber);

    // Create new player
    const player = new this.playerModel(createPlayerDto);

    // Generate unique session key
    player.uniqueKey = SecurityHelpers.generateUniqueKey();

    await player.save();
    return this.sanitizePlayerResponse(player);
  }

  async findById(id: string): Promise<PlayerResponseDto> {
    const player = await this.playerModel.findById(id);
    if (!player || player.isDeleted) {
      throw new NotFoundException('Player not found');
    }
    return this.sanitizePlayerResponse(player);
  }

  async findByMobileNumber(mobileNumber: string): Promise<PlayerDocument | null> {
    const normalizedNumber = SecurityHelpers.sanitizePhoneNumber(mobileNumber);
    return this.playerModel.findOne({
      mobileNumber: normalizedNumber,
      isDeleted: false
    });
  }

  async update(id: string, updatePlayerDto: UpdatePlayerDto): Promise<PlayerResponseDto> {
    const player = await this.playerModel.findById(id);
    if (!player || player.isDeleted) {
      throw new NotFoundException('Player not found');
    }

    // Check for email conflicts if updating email
    if (updatePlayerDto.email && updatePlayerDto.email !== player.email) {
      const existingPlayer = await this.playerModel.findOne({
        email: updatePlayerDto.email,
        _id: { $ne: id }
      });
      if (existingPlayer) {
        throw new ConflictException('Email already registered');
      }
    }

    Object.assign(player, updatePlayerDto);
    await player.save();
    return this.sanitizePlayerResponse(player);
  }

  async sendOTP(loginWithOTPDto: LoginWithOTPDto): Promise<{ message: string; otpSent: boolean }> {
    const { mobileNumber } = loginWithOTPDto;
    const normalizedNumber = SecurityHelpers.sanitizePhoneNumber(mobileNumber);

    let player = await this.playerModel.findOne({ mobileNumber: normalizedNumber });

    // If player doesn't exist, create a basic record for OTP verification
    if (!player) {
      player = new this.playerModel({
        mobileNumber: normalizedNumber,
        firstName: 'User', // Temporary, will be updated during registration
        lastName: 'Player',
        gender: 'other',
        dateOfBirth: new Date('1990-01-01'), // Temporary
        isMobileVerified: false
      });
    }

    // Check if account is locked
    if (SecurityHelpers.isAccountLocked(player.failedLoginAttempts, player.accountLockedUntil)) {
      throw new UnauthorizedException('Account is temporarily locked due to too many failed attempts');
    }

    // Generate and save OTP
    const otp = player.generateOTP();
    await player.save();

    // TODO: Send OTP via SMS service
    console.log(`OTP for ${mobileNumber}: ${otp}`); // For development only

    return {
      message: 'OTP sent successfully',
      otpSent: true
    };
  }

  async verifyOTP(verifyOTPDto: VerifyOTPDto): Promise<{ player: PlayerResponseDto; accessToken?: string; refreshToken?: string }> {
    const { mobileNumber, otp } = verifyOTPDto;
    const normalizedNumber = SecurityHelpers.sanitizePhoneNumber(mobileNumber);

    const player = await this.playerModel.findOne({ mobileNumber: normalizedNumber }).select('+otp +otpExpiry');
    if (!player) {
      throw new NotFoundException('Player not found');
    }

    // Check if account is locked
    if (SecurityHelpers.isAccountLocked(player.failedLoginAttempts, player.accountLockedUntil)) {
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Verify OTP
    const isValidOTP = player.verifyOTP(otp);
    if (!isValidOTP) {
      // Increment failed attempts
      player.failedLoginAttempts += 1;
      player.accountLockedUntil = SecurityHelpers.calculateLockoutTime(player.failedLoginAttempts);
      await player.save();

      throw new UnauthorizedException('Invalid or expired OTP');
    }

    // OTP verified successfully
    player.clearOTP();
    player.isMobileVerified = true;
    player.failedLoginAttempts = 0;
    player.accountLockedUntil = undefined;
    player.lastLogin = new Date();
    player.uniqueKey = SecurityHelpers.generateUniqueKey();

    await player.save();

    // Generate JWT token pair
    const { access_token, refresh_token } = await this.authService.generateTokenPair(player);

    return {
      player: this.sanitizePlayerResponse(player),
      accessToken: access_token,
      refreshToken: refresh_token
    };
  }

  async loginWithPassword(loginWithPasswordDto: LoginWithPasswordDto): Promise<{ player: PlayerResponseDto; accessToken?: string; refreshToken?: string }> {
    const { mobileNumber, password } = loginWithPasswordDto;
    const normalizedNumber = SecurityHelpers.sanitizePhoneNumber(mobileNumber);

    const player = await this.playerModel.findOne({ mobileNumber: normalizedNumber }).select('+password');
    if (!player || player.isDeleted) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (SecurityHelpers.isAccountLocked(player.failedLoginAttempts, player.accountLockedUntil)) {
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Check password
    const isValidPassword = await player.comparePassword(password);
    if (!isValidPassword) {
      player.failedLoginAttempts += 1;
      player.accountLockedUntil = SecurityHelpers.calculateLockoutTime(player.failedLoginAttempts);
      await player.save();

      throw new UnauthorizedException('Invalid credentials');
    }

    // Login successful
    player.failedLoginAttempts = 0;
    player.accountLockedUntil = undefined;
    player.lastLogin = new Date();
    player.uniqueKey = SecurityHelpers.generateUniqueKey();

    await player.save();

    // Generate JWT token pair
    const { access_token, refresh_token } = await this.authService.generateTokenPair(player);

    return {
      player: this.sanitizePlayerResponse(player),
      accessToken: access_token,
      refreshToken: refresh_token
    };
  }

  async changePassword(id: string, changePasswordDto: ChangePasswordDto): Promise<{ message: string }> {
    const { currentPassword, newPassword } = changePasswordDto;

    const player = await this.playerModel.findById(id).select('+password');
    if (!player || player.isDeleted) {
      throw new NotFoundException('Player not found');
    }

    // Verify current password
    if (player.password) {
      const isValidPassword = await player.comparePassword(currentPassword);
      if (!isValidPassword) {
        throw new UnauthorizedException('Current password is incorrect');
      }
    }

    // Set new password
    player.password = newPassword;
    await player.save();

    return { message: 'Password changed successfully' };
  }

  async deactivateAccount(id: string): Promise<{ message: string }> {
    const player = await this.playerModel.findById(id);
    if (!player || player.isDeleted) {
      throw new NotFoundException('Player not found');
    }

    player.isActive = false;
    await player.save();

    return { message: 'Account deactivated successfully' };
  }

  async deleteAccount(id: string): Promise<{ message: string }> {
    const player = await this.playerModel.findById(id);
    if (!player || player.isDeleted) {
      throw new NotFoundException('Player not found');
    }

    player.isDeleted = true;
    player.isActive = false;
    await player.save();

    return { message: 'Account deleted successfully' };
  }

  async getPlayerStats(): Promise<any> {
    const stats = await this.playerModel.aggregate([
      {
        $group: {
          _id: null,
          totalPlayers: { $sum: 1 },
          activePlayers: { $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] } },
          verifiedPlayers: { $sum: { $cond: [{ $eq: ['$isMobileVerified', true] }, 1, 0] } },
          googleAuthUsers: { $sum: { $cond: [{ $eq: ['$authProvider', 'google'] }, 1, 0] } },
          otpAuthUsers: { $sum: { $cond: [{ $eq: ['$authProvider', 'otp'] }, 1, 0] } }
        }
      }
    ]);

    return stats[0] || {
      totalPlayers: 0,
      activePlayers: 0,
      verifiedPlayers: 0,
      googleAuthUsers: 0,
      otpAuthUsers: 0
    };
  }

  private sanitizePlayerResponse(player: PlayerDocument): PlayerResponseDto {
    const sanitized = player.toObject();

    // Remove sensitive fields
    delete sanitized.password;
    delete sanitized.otp;
    delete sanitized.otpExpiry;
    delete sanitized.failedLoginAttempts;
    delete sanitized.accountLockedUntil;
    delete sanitized.uniqueKey;
    delete sanitized.isDeleted;

    return sanitized as PlayerResponseDto;
  }

  // Additional utility methods
  async findActivePlayersByFilters(filters: any, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const query = {
      ...filters,
      isActive: true,
      isDeleted: false
    };

    const [players, total] = await Promise.all([
      this.playerModel.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
      this.playerModel.countDocuments(query)
    ]);

    return {
      players: players.map(player => this.sanitizePlayerResponse(player)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.playerModel.findByIdAndUpdate(id, {
      lastLogin: new Date(),
      uniqueKey: SecurityHelpers.generateUniqueKey()
    });
  }
}