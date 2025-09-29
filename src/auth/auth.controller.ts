import { Controller, Post, Body, UnauthorizedException, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth, ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsMobilePhone } from 'class-validator';
import { AuthService, LoginResponse } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

class LoginDto {
  @ApiProperty({
    example: '+919876543210',
    description: 'Mobile number for login'
  })
  @IsString()
  @IsNotEmpty()
  // @IsMobilePhone('en-IN')
  mobileNumber: string;

  @ApiProperty({
    example: 'password123',
    description: 'User password'
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}

class RefreshTokenDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'Refresh token'
  })
  @IsString()
  @IsNotEmpty()
  refresh_token: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'User ID'
  })
  @IsString()
  @IsNotEmpty()
  userId: string;
}

class LogoutDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'User ID for logout'
  })
  @IsString()
  @IsNotEmpty()
  userId: string;
}

class VerifyTokenDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'JWT token to verify'
  })
  @IsString()
  @IsNotEmpty()
  token: string;
}

class LoginResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', description: 'JWT access token' })
  access_token: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', description: 'JWT refresh token' })
  refresh_token: string;

  @ApiProperty({
    description: 'User information',
    example: {
      id: '507f1f77bcf86cd799439011',
      mobileNumber: '+919876543210',
      email: 'user@example.com',
      role: 'player',
      isVerified: true
    }
  })
  user: {
    id: string;
    mobileNumber: string;
    email?: string;
    role: string;
    isVerified: boolean;
  };
}

class TokenResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', description: 'JWT access token' })
  access_token: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', description: 'JWT refresh token' })
  refresh_token: string;
}

class VerifyResponseDto {
  @ApiProperty({ example: true, description: 'Whether the token is valid' })
  valid: boolean;

  @ApiProperty({
    description: 'Token payload if valid',
    example: { id: '507f1f77bcf86cd799439011', role: 'player' },
    required: false
  })
  payload?: any;
}

class LogoutResponseDto {
  @ApiProperty({ example: 'Logged out successfully', description: 'Logout confirmation message' })
  message: string;
}

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('login')
  @ApiOperation({ summary: 'Login with mobile number and password' })
  @ApiResponse({
    status: 200,
    description: 'Successful login',
    type: LoginResponseDto
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiBody({ type: LoginDto })
  async login(@Body() loginDto: LoginDto): Promise<LoginResponse> {
    const { mobileNumber, password } = loginDto;
    return this.authService.login(mobileNumber, password);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh JWT token using refresh token' })
  @ApiResponse({
    status: 200,
    description: 'Token refreshed successfully',
    type: TokenResponseDto
  })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  @ApiBody({ type: RefreshTokenDto })
  async refresh(@Body() refreshTokenDto: RefreshTokenDto): Promise<{ access_token: string; refresh_token: string }> {
    return this.authService.refreshToken(refreshTokenDto.refresh_token, refreshTokenDto.userId);
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify JWT token and check blacklist' })
  @ApiResponse({
    status: 200,
    description: 'Token is valid',
    type: VerifyResponseDto
  })
  @ApiResponse({ status: 401, description: 'Invalid token' })
  @ApiBody({ type: VerifyTokenDto })
  async verify(@Body() body: VerifyTokenDto): Promise<{ valid: boolean; payload?: any }> {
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
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Logout user and revoke tokens' })
  @ApiResponse({
    status: 200,
    description: 'Logged out successfully',
    type: LogoutResponseDto
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiBody({ type: LogoutDto })
  async logout(@Body() logoutDto: LogoutDto, @Req() req: any): Promise<{ message: string }> {
    const jti = req.user?.jti; // Get JTI from JWT payload
    return this.authService.logout(jti, logoutDto.userId);
  }
}