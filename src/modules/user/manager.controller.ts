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
import { ManagerService } from './manager.service';
import {
  CreateManagerDto,
  UpdateManagerDto,
  BankAccountDetailsDto,
  UploadDocumentDto,
  VerifyManagerDto,
  RateManagerDto,
  ManagerResponseDto,
  ManagerListResponseDto,
  ManagerStatsDto,
  UpdateVerificationStatusDto
} from './dto/manager.dto';

@ApiTags('Managers')
@Controller('managers')
export class ManagerController {
  constructor(private readonly managerService: ManagerService) { }

  @Post('register')
  @ApiOperation({ summary: 'Register a new manager' })
  @ApiResponse({
    status: 201,
    description: 'Manager registered successfully',
    type: ManagerResponseDto
  })
  @ApiResponse({ status: 409, description: 'Manager already exists (mobile/email/PAN conflict)' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiBody({ type: CreateManagerDto })
  async register(@Body() createManagerDto: CreateManagerDto): Promise<ManagerResponseDto> {
    return this.managerService.create(createManagerDto);
  }

  @Get('profile/:id')
  @ApiOperation({ summary: 'Get manager profile by ID' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({
    status: 200,
    description: 'Manager profile retrieved successfully',
    type: ManagerResponseDto
  })
  @ApiResponse({ status: 404, description: 'Manager not found' })
  async getProfile(@Param('id') id: string): Promise<ManagerResponseDto> {
    return this.managerService.findById(id);
  }

  @Patch('profile/:id')
  @ApiOperation({ summary: 'Update manager profile' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
    type: ManagerResponseDto
  })
  @ApiResponse({ status: 404, description: 'Manager not found' })
  @ApiResponse({ status: 409, description: 'Email or PAN already exists' })
  @ApiBody({ type: UpdateManagerDto })
  // @UseGuards(AuthGuard) // TODO: Implement authentication guard
  async updateProfile(
    @Param('id') id: string,
    @Body() updateManagerDto: UpdateManagerDto
  ): Promise<ManagerResponseDto> {
    return this.managerService.update(id, updateManagerDto);
  }

  @Patch('bank-details/:id')
  @ApiOperation({ summary: 'Update manager bank account details' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({
    status: 200,
    description: 'Bank details updated successfully',
    type: ManagerResponseDto
  })
  @ApiResponse({ status: 404, description: 'Manager not found' })
  @ApiResponse({ status: 400, description: 'Invalid bank details' })
  @ApiBody({ type: BankAccountDetailsDto })
  // @UseGuards(AuthGuard) // TODO: Implement authentication guard
  async updateBankDetails(
    @Param('id') id: string,
    @Body() bankDetails: BankAccountDetailsDto
  ): Promise<ManagerResponseDto> {
    return this.managerService.updateBankDetails(id, bankDetails);
  }

  @Post('upload-document/:id')
  @ApiOperation({ summary: 'Upload verification documents' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({
    status: 200,
    description: 'Document uploaded successfully',
    type: ManagerResponseDto
  })
  @ApiResponse({ status: 404, description: 'Manager not found' })
  @ApiResponse({ status: 400, description: 'Invalid document type' })
  @ApiBody({ type: UploadDocumentDto })
  // @UseGuards(AuthGuard) // TODO: Implement authentication guard
  async uploadDocument(
    @Param('id') id: string,
    @Body() uploadDocumentDto: UploadDocumentDto
  ): Promise<ManagerResponseDto> {
    return this.managerService.uploadDocument(id, uploadDocumentDto);
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify manager (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Manager verification status updated',
    type: ManagerResponseDto
  })
  @ApiResponse({ status: 404, description: 'Manager not found' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @ApiBody({ type: VerifyManagerDto })
  // @UseGuards(AdminGuard) // TODO: Implement admin guard
  async verifyManager(
    @Body() verifyManagerDto: VerifyManagerDto,
    @Req() req: any // TODO: Replace with proper user object from JWT
  ): Promise<ManagerResponseDto> {
    const adminId = req.user?.id || 'admin'; // TODO: Get from JWT token
    return this.managerService.verifyManager(verifyManagerDto, adminId);
  }

  @Post('rate/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rate a manager' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({
    status: 200,
    description: 'Manager rated successfully',
    type: ManagerResponseDto
  })
  @ApiResponse({ status: 404, description: 'Manager not found' })
  @ApiResponse({ status: 403, description: 'Cannot rate unverified manager' })
  @ApiBody({ type: RateManagerDto })
  // @UseGuards(AuthGuard) // TODO: Implement authentication guard
  async rateManager(
    @Param('id') id: string,
    @Body() rateManagerDto: RateManagerDto
  ): Promise<ManagerResponseDto> {
    return this.managerService.rateManager(id, rateManagerDto);
  }

  @Get('list')
  @ApiOperation({ summary: 'Get managers list with pagination and filters' })
  @ApiQuery({ name: 'status', required: false, type: String, description: 'Filter by verification status (pending, in_review, verified, rejected, all)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 20)' })
  @ApiResponse({
    status: 200,
    description: 'Managers list retrieved successfully',
    type: ManagerListResponseDto
  })
  // @UseGuards(AdminGuard) // TODO: Implement admin guard for full list
  async getManagersList(
    @Query('status') status: string = 'all',
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20
  ): Promise<ManagerListResponseDto> {
    return this.managerService.getManagersByStatus(status, page, limit);
  }

  @Get('top-rated')
  @ApiOperation({ summary: 'Get top-rated managers' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of managers to return (default: 10)' })
  @ApiResponse({
    status: 200,
    description: 'Top-rated managers retrieved successfully',
    type: [ManagerResponseDto]
  })
  async getTopRatedManagers(
    @Query('limit') limit: number = 10
  ): Promise<ManagerResponseDto[]> {
    return this.managerService.getTopRatedManagers(limit);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search managers by name, business type, or description' })
  @ApiQuery({ name: 'q', required: true, type: String, description: 'Search query' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 20)' })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
    type: ManagerListResponseDto
  })
  async searchManagers(
    @Query('q') searchTerm: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20
  ): Promise<ManagerListResponseDto> {
    return this.managerService.searchManagers(searchTerm, page, limit);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get manager statistics (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Manager statistics retrieved successfully',
    type: ManagerStatsDto
  })
  // @UseGuards(AdminGuard) // TODO: Implement admin guard
  async getManagerStats(): Promise<ManagerStatsDto> {
    return this.managerService.getManagerStats();
  }

  @Get('pending-verification')
  @ApiOperation({ summary: 'Get all managers pending verification (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Pending verifications retrieved successfully',
    type: [ManagerResponseDto]
  })
  // @UseGuards(AdminGuard) // TODO: Implement admin guard
  async getPendingVerifications(): Promise<ManagerResponseDto[]> {
    return this.managerService.getAllPendingVerifications();
  }

  @Patch('verification-status/:id')
  @ApiOperation({ summary: 'Update manager verification status (Admin only)' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({
    status: 200,
    description: 'Verification status updated successfully',
    type: ManagerResponseDto
  })
  @ApiResponse({ status: 404, description: 'Manager not found' })
  @ApiBody({ type: UpdateVerificationStatusDto })
  // @UseGuards(AdminGuard) // TODO: Implement admin guard
  async updateVerificationStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateVerificationStatusDto
  ): Promise<ManagerResponseDto> {
    return this.managerService.updateVerificationStatus(id, updateStatusDto.status, updateStatusDto.notes);
  }

  @Post('deactivate/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate manager account' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({
    status: 200,
    description: 'Account deactivated successfully',
    schema: {
      properties: {
        message: { type: 'string', example: 'Manager account deactivated successfully' }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Manager not found' })
  // @UseGuards(AuthGuard) // TODO: Implement authentication guard
  async deactivateAccount(@Param('id') id: string): Promise<{ message: string }> {
    return this.managerService.deactivateAccount(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete manager account (soft delete)' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({
    status: 200,
    description: 'Account deleted successfully',
    schema: {
      properties: {
        message: { type: 'string', example: 'Manager account deleted successfully' }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Manager not found' })
  // @UseGuards(AuthGuard) // TODO: Implement authentication guard
  async deleteAccount(@Param('id') id: string): Promise<{ message: string }> {
    return this.managerService.deleteAccount(id);
  }

  // Internal API endpoints for system use

  @Post('increment-turf/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Increment turf count for manager (Internal API)' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({ status: 200, description: 'Turf count incremented successfully' })
  // @UseGuards(InternalApiGuard) // TODO: Implement internal API guard
  async incrementTurfCount(@Param('id') id: string): Promise<{ message: string }> {
    await this.managerService.incrementTurfCount(id);
    return { message: 'Turf count incremented successfully' };
  }

  @Post('decrement-turf/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Decrement turf count for manager (Internal API)' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({ status: 200, description: 'Turf count decremented successfully' })
  // @UseGuards(InternalApiGuard) // TODO: Implement internal API guard
  async decrementTurfCount(@Param('id') id: string): Promise<{ message: string }> {
    await this.managerService.decrementTurfCount(id);
    return { message: 'Turf count decremented successfully' };
  }

  @Post('increment-booking/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Increment booking count for manager (Internal API)' })
  @ApiParam({ name: 'id', description: 'Manager ID' })
  @ApiResponse({ status: 200, description: 'Booking count incremented successfully' })
  // @UseGuards(InternalApiGuard) // TODO: Implement internal API guard
  async incrementBookingCount(@Param('id') id: string): Promise<{ message: string }> {
    await this.managerService.incrementBookingCount(id);
    return { message: 'Booking count incremented successfully' };
  }

  // Additional utility endpoints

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
    const manager = await this.managerService.findByEmail(email);
    return { exists: !!manager };
  }

  @Get('check-pan/:panNumber')
  @ApiOperation({ summary: 'Check if PAN number is already registered' })
  @ApiParam({ name: 'panNumber', description: 'PAN number to check' })
  @ApiResponse({
    status: 200,
    description: 'PAN check result',
    schema: {
      properties: {
        exists: { type: 'boolean', example: false }
      }
    }
  })
  async checkPAN(@Param('panNumber') panNumber: string): Promise<{ exists: boolean }> {
    const manager = await this.managerService.findByPAN(panNumber);
    return { exists: !!manager };
  }

  @Get('business-types')
  @ApiOperation({ summary: 'Get list of business types' })
  @ApiResponse({
    status: 200,
    description: 'Business types retrieved successfully',
    schema: {
      properties: {
        businessTypes: {
          type: 'array',
          items: { type: 'string' },
          example: ['Sports Complex Management', 'Turf Rental', 'Event Management', 'Fitness Center']
        }
      }
    }
  })
  async getBusinessTypes(): Promise<{ businessTypes: string[] }> {
    // This could be fetched from database or configuration
    const businessTypes = [
      'Sports Complex Management',
      'Turf Rental',
      'Event Management',
      'Fitness Center',
      'Community Center',
      'School/College Sports',
      'Corporate Recreation',
      'Private Ground Owner'
    ];

    return { businessTypes };
  }
}