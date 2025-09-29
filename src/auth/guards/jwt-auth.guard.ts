import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Player } from '../../modules/user/schemas/player.schema';
import { Manager } from '../../modules/user/schemas/manager.schema';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    @InjectModel(Player.name) private playerModel: Model<Player>,
    @InjectModel(Manager.name) private managerModel: Model<Manager>,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const canActivate = await super.canActivate(context);

    if (!canActivate) {
      return false;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Check if token is blacklisted
    if (user?.jti && user?.sub) {
      try {
        const isNotBlacklisted = await this.validateTokenNotBlacklisted(user);
        if (!isNotBlacklisted) {
          throw new UnauthorizedException('Token has been revoked');
        }
      } catch (error) {
        console.error('Error validating token blacklist:', error);
        throw new UnauthorizedException('Token validation failed');
      }
    }

    return true;
  }

  /**
   * Check if token is not blacklisted
   */
  private async validateTokenNotBlacklisted(payload: any): Promise<boolean> {
    if (!payload.jti) return true; // Old tokens without JTI are allowed

    // First try to find in players
    let user = await this.playerModel.findById(payload.sub);

    // If not found, try managers
    if (!user) {
      user = await this.managerModel.findById(payload.sub);
    }

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return !(user as any).isTokenBlacklisted(payload.jti);
  }

  handleRequest(err: any, user: any, info: any) {
    // Handle authentication errors or success
    if (err || !user) {
      throw err || new UnauthorizedException('Authentication failed');
    }
    return user;
  }
}