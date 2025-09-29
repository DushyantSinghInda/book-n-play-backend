import { Controller, Post, Body, UnauthorizedException, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService, LoginResponse } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

class LoginDto {
  mobileNumber: string;
  password: string;
}

class RefreshTokenDto {
  refresh_token: string;
  userId: string;
}

class LogoutDto {
  userId: string;
}

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('login')
  @ApiOperation({ summary: 'Login with mobile number and password' })
  @ApiResponse({ status: 200, description: 'Successful login' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiBody({ type: LoginDto })
  async login(@Body() loginDto: LoginDto): Promise<LoginResponse> {
    const { mobileNumber, password } = loginDto;
    return this.authService.login(mobileNumber, password);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh JWT token using refresh token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  @ApiBody({ type: RefreshTokenDto })
  async refresh(@Body() refreshTokenDto: RefreshTokenDto): Promise<{ access_token: string; refresh_token: string }> {
    return this.authService.refreshToken(refreshTokenDto.refresh_token, refreshTokenDto.userId);
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify JWT token and check blacklist' })
  @ApiResponse({ status: 200, description: 'Token is valid' })
  @ApiResponse({ status: 401, description: 'Invalid token' })
  async verify(@Body() body: { token: string }): Promise<{ valid: boolean; payload?: any }> {
    try {
      const payload = await this.authService.verifyToken(body.token);
      const isNotBlacklisted = await this.authService.validateTokenNotBlacklisted(payload);

      if (!isNotBlacklisted) {
        throw new UnauthorizedException('Token has been revoked');
      }

      return { valid: true, payload };
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout user and revoke tokens' })
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiBody({ type: LogoutDto })
  async logout(@Body() logoutDto: LogoutDto, @Req() req: any): Promise<{ message: string }> {
    const jti = req.user?.jti; // Get JTI from JWT payload
    return this.authService.logout(jti, logoutDto.userId);
  }
}