import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBearerAuth,
  ApiParam,
  ApiBody
} from '@nestjs/swagger';
import { PlayerService } from './player.service';
import {
  CreatePlayerDto,
  UpdatePlayerDto,
  LoginWithOTPDto,
  VerifyOTPDto,
  LoginWithPasswordDto,
  ChangePasswordDto,
  PlayerResponseDto
} from './dto/player.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles, UserRole } from '../../auth/decorators/roles.decorator';

@ApiTags('Players')
@Controller('players')
export class PlayerController {
  constructor(private readonly playerService: PlayerService) { }

  @Post('register')
  @ApiOperation({ summary: 'Register a new player' })
  @ApiResponse({
    status: 201,
    description: 'Player registered successfully',
    type: PlayerResponseDto
  })
  @ApiResponse({ status: 409, description: 'Player already exists' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiBody({ type: CreatePlayerDto })
  async register(@Body() createPlayerDto: CreatePlayerDto): Promise<PlayerResponseDto> {
    return this.playerService.create(createPlayerDto);
  }

  @Post('auth/send-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send OTP for login/registration' })
  @ApiResponse({
    status: 200,
    description: 'OTP sent successfully',
    schema: {
      properties: {
        message: { type: 'string', example: 'OTP sent successfully' },
        otpSent: { type: 'boolean', example: true }
      }
    }
  })
  @ApiResponse({ status: 429, description: 'Too many OTP requests' })
  @ApiBody({ type: LoginWithOTPDto })
  async sendOTP(@Body() loginWithOTPDto: LoginWithOTPDto): Promise<{ message: string; otpSent: boolean }> {
    return this.playerService.sendOTP(loginWithOTPDto);
  }

  @Post('auth/verify-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify OTP and login' })
  @ApiResponse({
    status: 200,
    description: 'OTP verified successfully',
    schema: {
      properties: {
        player: { $ref: '#/components/schemas/PlayerResponseDto' },
        accessToken: { type: 'string', example: 'jwt_token_here' }
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Invalid or expired OTP' })
  @ApiBody({ type: VerifyOTPDto })
  async verifyOTP(@Body() verifyOTPDto: VerifyOTPDto): Promise<{ player: PlayerResponseDto; accessToken?: string }> {
    return this.playerService.verifyOTP(verifyOTPDto);
  }

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with mobile number and password' })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    schema: {
      properties: {
        player: { $ref: '#/components/schemas/PlayerResponseDto' },
        accessToken: { type: 'string', example: 'jwt_token_here' }
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiBody({ type: LoginWithPasswordDto })
  async login(@Body() loginWithPasswordDto: LoginWithPasswordDto): Promise<{ player: PlayerResponseDto; accessToken?: string }> {
    return this.playerService.loginWithPassword(loginWithPasswordDto);
  }

  @Get('profile/:id')
  @ApiOperation({ summary: 'Get player profile by ID' })
  @ApiParam({ name: 'id', description: 'Player ID' })
  @ApiResponse({
    status: 200,
    description: 'Player profile retrieved successfully',
    type: PlayerResponseDto
  })
  @ApiResponse({ status: 404, description: 'Player not found' })
  async getProfile(@Param('id') id: string): Promise<PlayerResponseDto> {
    return this.playerService.findById(id);
  }

  @Patch('profile/:id')
  @ApiOperation({ summary: 'Update player profile' })
  @ApiParam({ name: 'id', description: 'Player ID' })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
    type: PlayerResponseDto
  })
  @ApiResponse({ status: 404, description: 'Player not found' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  @ApiBody({ type: UpdatePlayerDto })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async updateProfile(
    @Param('id') id: string,
    @Body() updatePlayerDto: UpdatePlayerDto
  ): Promise<PlayerResponseDto> {
    return this.playerService.update(id, updatePlayerDto);
  }

  @Post('change-password/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change player password' })
  @ApiParam({ name: 'id', description: 'Player ID' })
  @ApiResponse({
    status: 200,
    description: 'Password changed successfully',
    schema: {
      properties: {
        message: { type: 'string', example: 'Password changed successfully' }
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Current password is incorrect' })
  @ApiResponse({ status: 404, description: 'Player not found' })
  @ApiBody({ type: ChangePasswordDto })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async changePassword(
    @Param('id') id: string,
    @Body() changePasswordDto: ChangePasswordDto
  ): Promise<{ message: string }> {
    return this.playerService.changePassword(id, changePasswordDto);
  }

  @Post('deactivate/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate player account' })
  @ApiParam({ name: 'id', description: 'Player ID' })
  @ApiResponse({
    status: 200,
    description: 'Account deactivated successfully',
    schema: {
      properties: {
        message: { type: 'string', example: 'Account deactivated successfully' }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Player not found' })
  // @UseGuards(AuthGuard) // TODO: Implement authentication guard
  async deactivateAccount(@Param('id') id: string): Promise<{ message: string }> {
    return this.playerService.deactivateAccount(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete player account (soft delete)' })
  @ApiParam({ name: 'id', description: 'Player ID' })
  @ApiResponse({
    status: 200,
    description: 'Account deleted successfully',
    schema: {
      properties: {
        message: { type: 'string', example: 'Account deleted successfully' }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Player not found' })
  // @UseGuards(AuthGuard) // TODO: Implement authentication guard
  async deleteAccount(@Param('id') id: string): Promise<{ message: string }> {
    return this.playerService.deleteAccount(id);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search players with filters' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 20)' })
  @ApiQuery({ name: 'gender', required: false, type: String, description: 'Filter by gender' })
  @ApiQuery({ name: 'verified', required: false, type: Boolean, description: 'Filter by verification status' })
  @ApiQuery({ name: 'authProvider', required: false, type: String, description: 'Filter by auth provider' })
  @ApiResponse({
    status: 200,
    description: 'Players retrieved successfully',
    schema: {
      properties: {
        players: { type: 'array', items: { $ref: '#/components/schemas/PlayerResponseDto' } },
        total: { type: 'number', example: 150 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 20 },
        totalPages: { type: 'number', example: 8 }
      }
    }
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  async searchPlayers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('gender') gender?: string,
    @Query('verified') verified?: boolean,
    @Query('authProvider') authProvider?: string
  ) {
    const filters: any = {};

    if (gender) filters.gender = gender;
    if (verified !== undefined) filters.isMobileVerified = verified;
    if (authProvider) filters.authProvider = authProvider;

    return this.playerService.findActivePlayersByFilters(filters, page, limit);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get player statistics (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Player statistics retrieved successfully',
    schema: {
      properties: {
        totalPlayers: { type: 'number', example: 1250 },
        activePlayers: { type: 'number', example: 1100 },
        verifiedPlayers: { type: 'number', example: 950 },
        googleAuthUsers: { type: 'number', example: 300 },
        otpAuthUsers: { type: 'number', example: 950 }
      }
    }
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  async getPlayerStats() {
    return this.playerService.getPlayerStats();
  }

  @Post('update-last-login/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update last login timestamp' })
  @ApiParam({ name: 'id', description: 'Player ID' })
  @ApiResponse({ status: 200, description: 'Last login updated successfully' })
  @ApiResponse({ status: 404, description: 'Player not found' })
  // @UseGuards(AuthGuard) // TODO: Implement authentication guard
  async updateLastLogin(@Param('id') id: string): Promise<{ message: string }> {
    await this.playerService.updateLastLogin(id);
    return { message: 'Last login updated successfully' };
  }

  // Additional endpoints for specific use cases

  @Get('check-mobile/:mobileNumber')
  @ApiOperation({ summary: 'Check if mobile number is already registered' })
  @ApiParam({ name: 'mobileNumber', description: 'Mobile number to check' })
  @ApiResponse({
    status: 200,
    description: 'Mobile number check result',
    schema: {
      properties: {
        exists: { type: 'boolean', example: true },
        verified: { type: 'boolean', example: true }
      }
    }
  })
  async checkMobileNumber(@Param('mobileNumber') mobileNumber: string): Promise<{ exists: boolean; verified: boolean }> {
    const player = await this.playerService.findByMobileNumber(mobileNumber);
    return {
      exists: !!player,
      verified: player ? player.isMobileVerified : false
    };
  }

  @Get('check-email/:email')
  @ApiOperation({ summary: 'Check if email is already registered' })
  @ApiParam({ name: 'email', description: 'Email to check' })
  @ApiResponse({
    status: 200,
    description: 'Email check result',
    schema: {
      properties: {
        exists: { type: 'boolean', example: false }
      }
    }
  })
  async checkEmail(@Param('email') email: string): Promise<{ exists: boolean }> {
    // This would need to be implemented in the service
    // const player = await this.playerService.findByEmail(email);
    return { exists: false }; // Placeholder
  }
}