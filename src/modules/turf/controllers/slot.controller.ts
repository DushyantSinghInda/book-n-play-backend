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
import { SlotService } from '../services/slot.service';
import {
    CreateSlotDto,
    CreateBulkSlotsDto,
    UpdateSlotDto,
    BookSlotDto,
    SlotQueryDto,
    ManagerSlotsStatsDto,
    CancelBookingDto,
    UpdatePaymentStatusDto
} from '../dto/slot.dto';
import { JwtAuthGuard } from '../../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/guards/roles.guard';
import { Roles, UserRole } from '../../../auth/decorators/roles.decorator';
import { SlotDocument } from '../schemas/slot.schema';

@ApiTags('Slots')
@Controller('slots')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class SlotController {
    constructor(private readonly slotService: SlotService) { }

    @Post()
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Create a new slot' })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Slot created successfully',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid slot data or time conflict'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role required or venue permission denied'
    })
    @ApiBody({ type: CreateSlotDto })
    async create(@Body() createSlotDto: CreateSlotDto, @Req() req: any): Promise<SlotDocument> {
        return this.slotService.create(createSlotDto, req.user.id);
    }

    @Post('bulk')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Create multiple slots' })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Slots created successfully',
        type: 'array'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid bulk slot data'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role required or venue permission denied'
    })
    @ApiBody({ type: CreateBulkSlotsDto })
    async createBulk(@Body() createBulkSlotsDto: CreateBulkSlotsDto, @Req() req: any): Promise<SlotDocument[]> {
        return this.slotService.createBulk(createBulkSlotsDto, req.user.id);
    }

    @Get()
    @ApiOperation({ summary: 'Get all slots with optional filtering' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
    @ApiQuery({ name: 'venue', required: false, type: String, description: 'Filter by venue ID' })
    @ApiQuery({ name: 'date', required: false, type: String, description: 'Filter by specific date (YYYY-MM-DD)' })
    @ApiQuery({ name: 'startDate', required: false, type: String, description: 'Filter from start date' })
    @ApiQuery({ name: 'endDate', required: false, type: String, description: 'Filter to end date' })
    @ApiQuery({ name: 'status', required: false, enum: ['available', 'booked', 'blocked', 'cancelled', 'completed'], description: 'Filter by status' })
    @ApiQuery({ name: 'sportType', required: false, type: String, description: 'Filter by sport type' })
    @ApiQuery({ name: 'startTime', required: false, type: String, description: 'Filter by start time (HH:MM)' })
    @ApiQuery({ name: 'endTime', required: false, type: String, description: 'Filter by end time (HH:MM)' })
    @ApiQuery({ name: 'minPrice', required: false, type: Number, description: 'Minimum price filter' })
    @ApiQuery({ name: 'maxPrice', required: false, type: Number, description: 'Maximum price filter' })
    @ApiQuery({ name: 'onlyBookable', required: false, type: Boolean, description: 'Show only bookable slots' })
    @ApiQuery({ name: 'sortBy', required: false, enum: ['date', 'price', 'time'], description: 'Sort field' })
    @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Slots retrieved successfully',
        type: 'object'
    })
    async findAll(@Query() query: SlotQueryDto) {
        return this.slotService.findAll(query);
    }

    @Get('availability/:venueId')
    @ApiOperation({ summary: 'Check slot availability for a venue' })
    @ApiParam({ name: 'venueId', description: 'Venue ID' })
    @ApiQuery({ name: 'date', required: true, type: String, description: 'Date to check (YYYY-MM-DD)' })
    @ApiQuery({ name: 'startTime', required: true, type: String, description: 'Start time (HH:MM)' })
    @ApiQuery({ name: 'endTime', required: true, type: String, description: 'End time (HH:MM)' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Availability status retrieved',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid venue ID or time format'
    })
    async checkAvailability(
        @Param('venueId') venueId: string,
        @Query('date') date: string,
        @Query('startTime') startTime: string,
        @Query('endTime') endTime: string
    ) {
        return this.slotService.checkAvailability(venueId, date, { startTime, endTime });
    }

    @Get('venue/:venueId')
    @ApiOperation({ summary: 'Get slots for a specific venue' })
    @ApiParam({ name: 'venueId', description: 'Venue ID' })
    @ApiQuery({ name: 'date', required: false, type: String, description: 'Filter by date (YYYY-MM-DD)' })
    @ApiQuery({ name: 'status', required: false, enum: ['available', 'booked', 'blocked', 'cancelled', 'completed'], description: 'Filter by status' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Venue slots retrieved successfully',
        type: 'array'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid venue ID'
    })
    async findByVenue(
        @Param('venueId') venueId: string,
        @Query() query: Partial<SlotQueryDto>
    ): Promise<SlotDocument[]> {
        return this.slotService.findByVenue(venueId, query);
    }

    @Get('my-slots')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Get slots created by current manager' })
    @ApiQuery({ name: 'startDate', required: false, type: String, description: 'Filter from start date' })
    @ApiQuery({ name: 'endDate', required: false, type: String, description: 'Filter to end date' })
    @ApiQuery({ name: 'venue', required: false, type: String, description: 'Filter by venue ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Manager slots retrieved successfully',
        type: 'array'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role required'
    })
    async findByManager(@Req() req: any, @Query() query: ManagerSlotsStatsDto): Promise<SlotDocument[]> {
        return this.slotService.findByManager(req.user.id, query);
    }

    @Get('my-bookings')
    @UseGuards(RolesGuard)
    @Roles(UserRole.PLAYER)
    @ApiOperation({ summary: 'Get bookings made by current player' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Player bookings retrieved successfully',
        type: 'array'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Player role required'
    })
    async findByPlayer(@Req() req: any): Promise<SlotDocument[]> {
        return this.slotService.findByPlayer(req.user.id);
    }

    @Get('stats')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Get booking statistics for manager' })
    @ApiQuery({ name: 'startDate', required: false, type: String, description: 'Stats from start date' })
    @ApiQuery({ name: 'endDate', required: false, type: String, description: 'Stats to end date' })
    @ApiQuery({ name: 'venue', required: false, type: String, description: 'Filter by venue ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Manager statistics retrieved',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role required'
    })
    async getManagerStats(@Req() req: any, @Query() query: ManagerSlotsStatsDto) {
        return this.slotService.getManagerStats(req.user.id, query);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get slot by ID' })
    @ApiParam({ name: 'id', description: 'Slot ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Slot found',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Slot not found'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid slot ID'
    })
    async findOne(@Param('id') id: string): Promise<SlotDocument> {
        return this.slotService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Update slot details' })
    @ApiParam({ name: 'id', description: 'Slot ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Slot updated successfully',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Slot not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role or slot ownership required'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid update data or cannot modify booked slot'
    })
    @ApiBody({ type: UpdateSlotDto })
    async update(
        @Param('id') id: string,
        @Body() updateSlotDto: UpdateSlotDto,
        @Req() req: any
    ): Promise<SlotDocument> {
        return this.slotService.update(id, updateSlotDto, req.user.id);
    }

    @Post(':id/book')
    @UseGuards(RolesGuard)
    @Roles(UserRole.PLAYER)
    @ApiOperation({ summary: 'Book a slot' })
    @ApiParam({ name: 'id', description: 'Slot ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Slot booked successfully',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Slot not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Player role required'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Slot not available for booking'
    })
    @ApiBody({ type: BookSlotDto })
    async bookSlot(
        @Param('id') id: string,
        @Body() bookSlotDto: BookSlotDto,
        @Req() req: any
    ): Promise<SlotDocument> {
        // Set the player ID from the authenticated user
        bookSlotDto.playerId = req.user.id;
        return this.slotService.bookSlot(id, bookSlotDto);
    }

    @Post(':id/cancel')
    @ApiOperation({ summary: 'Cancel a booking' })
    @ApiParam({ name: 'id', description: 'Slot ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Booking cancelled successfully',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Slot not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Only booker or manager can cancel'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Slot not booked or cannot be cancelled'
    })
    @ApiBody({ type: CancelBookingDto })
    async cancelBooking(
        @Param('id') id: string,
        @Body() cancelBookingDto: CancelBookingDto,
        @Req() req: any
    ): Promise<SlotDocument> {
        return this.slotService.cancelBooking(id, cancelBookingDto, req.user.id);
    }

    @Patch(':id/payment')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: 'Update payment status' })
    @ApiParam({ name: 'id', description: 'Slot ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Payment status updated successfully',
        type: 'object'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Slot not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role required'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'No booking found for this slot'
    })
    @ApiBody({ type: UpdatePaymentStatusDto })
    async updatePaymentStatus(
        @Param('id') id: string,
        @Body() updatePaymentDto: UpdatePaymentStatusDto,
        @Req() req: any
    ): Promise<SlotDocument> {
        return this.slotService.updatePaymentStatus(id, updatePaymentDto, req.user.id);
    }

    @Delete(':id')
    @UseGuards(RolesGuard)
    @Roles(UserRole.MANAGER)
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete slot' })
    @ApiParam({ name: 'id', description: 'Slot ID' })
    @ApiResponse({
        status: HttpStatus.NO_CONTENT,
        description: 'Slot deleted successfully'
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Slot not found'
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Access denied - Manager role or slot ownership required'
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Cannot delete booked slots'
    })
    async remove(@Param('id') id: string, @Req() req: any): Promise<{ message: string }> {
        return this.slotService.remove(id, req.user.id);
    }
}