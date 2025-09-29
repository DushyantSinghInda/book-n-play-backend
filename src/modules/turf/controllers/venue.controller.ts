import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    UseGuards,
    Req,
    HttpStatus,
    HttpCode
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { VenueService } from '../services/venue.service';
import { CreateVenueDto, UpdateVenueDto, VenueQueryDto, RateVenueDto, UpdateVenueStatusDto, VenueVerificationDto } from '../dto/venue.dto';
import { JwtAuthGuard } from '../../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/guards/roles.guard';
import { Roles, UserRole } from '../../../auth/decorators/roles.decorator';
import { VenueDocument } from '../schemas/venue.schema';

@ApiTags('Venues')
@Controller('venues')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class VenueController {
    constructor(private readonly venueService: VenueService) { }

    @Post()
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Create a new venue' })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Venue created successfully',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid venue data'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role required'
    })
    @ApiBody({ type: CreateVenueDto })
    async create(@Body() createVenueDto: CreateVenueDto, @Req() req: any): Promise<VenueDocument> {
        return this.venueService.create(createVenueDto, req.user.id);
    }

    @Get()
    @ApiOperation({ summary: 'Get all venues with optional filtering' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
    @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by venue name' })
    @ApiQuery({ name: 'sportType', required: false, type: String, description: 'Filter by sport type' })
    @ApiQuery({ name: 'city', required: false, type: String, description: 'Filter by city' })
    @ApiQuery({ name: 'state', required: false, type: String, description: 'Filter by state' })
    @ApiQuery({ name: 'isActive', required: false, type: Boolean, description: 'Filter by active status' })
    @ApiQuery({ name: 'isVerified', required: false, type: Boolean, description: 'Filter by verification status' })
    @ApiQuery({ name: 'minRating', required: false, type: Number, description: 'Minimum rating filter' })
    @ApiQuery({ name: 'maxRating', required: false, type: Number, description: 'Maximum rating filter' })
    @ApiQuery({ name: 'sortBy', required: false, enum: ['name', 'rating', 'createdAt', 'totalBookings'], description: 'Sort field' })
    @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Venues retrieved successfully',
        type: 'object'
    })
    async findAll(@Query() query: VenueQueryDto) {
        return this.venueService.findAll(query);
    }

    @Get('nearby')
    @ApiOperation({ summary: 'Find venues near a location' })
    @ApiQuery({ name: 'latitude', required: true, type: Number, description: 'Latitude coordinate' })
    @ApiQuery({ name: 'longitude', required: true, type: Number, description: 'Longitude coordinate' })
    @ApiQuery({ name: 'radius', required: false, type: Number, description: 'Search radius in meters (default: 5000)' })
    @ApiQuery({ name: 'sportType', required: false, type: String, description: 'Filter by sport type' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Maximum number of results (default: 10)' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Nearby venues found',
        type: 'array'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid coordinates provided'
    })
    async findNearby(
        @Query('latitude') latitude: number,
        @Query('longitude') longitude: number,
        @Query('radius') radius?: number,
        @Query('sportType') sportType?: string,
        @Query('limit') limit?: number
    ) {
        return this.venueService.findNearby(latitude, longitude, radius || 10);
    }

    @Get('my-venues')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Get venues managed by current manager' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Manager venues retrieved successfully',
        type: 'array'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role required'
    })
    async findByManager(@Req() req: any): Promise<VenueDocument[]> {
        return this.venueService.findByManager(req.user.id);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get venue by ID' })
    @ApiParam({ name: 'id', description: 'Venue ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Venue found',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Venue not found'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid venue ID'
    })
    async findOne(@Param('id') id: string): Promise<VenueDocument> {
        return this.venueService.findOne(id);
    }

    @Get(':id/stats')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Get venue statistics (Manager only)' })
    @ApiParam({ name: 'id', description: 'Venue ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Venue statistics retrieved',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Venue not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role or venue ownership required'
    })
    async getVenueStats(@Param('id') id: string, @Req() req: any) {
        return this.venueService.getVenueStats(id, req.user.id);
    }

    @Patch(':id')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Update venue details' })
    @ApiParam({ name: 'id', description: 'Venue ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Venue updated successfully',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Venue not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role or venue ownership required'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid update data'
    })
    @ApiBody({ type: UpdateVenueDto })
    async update(
        @Param('id') id: string,
        @Body() updateVenueDto: UpdateVenueDto,
        @Req() req: any
    ): Promise<VenueDocument> {
        return this.venueService.update(id, updateVenueDto, req.user.id);
    }

    @Patch(':id/status')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Update venue status (active/inactive)' })
    @ApiParam({ name: 'id', description: 'Venue ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Venue status updated successfully',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Venue not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role or venue ownership required'
    })
    @ApiBody({ type: UpdateVenueStatusDto })
    async updateStatus(
        @Param('id') id: string,
        @Body() updateStatusDto: UpdateVenueStatusDto,
        @Req() req: any
    ): Promise<VenueDocument> {
        return this.venueService.updateStatus(id, updateStatusDto.isActive ? 'active' : 'inactive', req.user.id);
    }

    @Post(':id/rate')
    @UseGuards(RolesGuard)
    @Roles(UserRole.PLAYER)
    @ApiOperation({ summary: 'Rate a venue (Player only)' })
    @ApiParam({ name: 'id', description: 'Venue ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Venue rated successfully',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Venue not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Player role required'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid rating data or already rated'
    })
    @ApiBody({ type: RateVenueDto })
    async rateVenue(
        @Param('id') id: string,
        @Body() rateVenueDto: RateVenueDto,
        @Req() req: any
    ): Promise<VenueDocument> {
        return this.venueService.rateVenue(id, rateVenueDto, req.user.id);
    }

    @Patch(':id/verify')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    @ApiOperation({ summary: 'Verify venue (Admin only)' })
    @ApiParam({ name: 'id', description: 'Venue ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Venue verification status updated',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Venue not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Admin role required'
    })
    @ApiBody({ type: VenueVerificationDto })
    async verifyVenue(
        @Param('id') id: string,
        @Body() verificationDto: VenueVerificationDto,
        @Req() req?: any
    ): Promise<VenueDocument> {
        return this.venueService.verifyVenue(id, req.user.id);
    }

    @Delete(':id')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete venue' })
    @ApiParam({ name: 'id', description: 'Venue ID' })
    @ApiResponse({
        status: HttpStatus.NO_CONTENT,
        description: 'Venue deleted successfully'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Venue not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role or venue ownership required'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Cannot delete venue with active bookings'
    })
    async remove(@Param('id') id: string, @Req() req: any): Promise<{ message: string }> {
        return this.venueService.remove(id, req.user.id);
    }
}