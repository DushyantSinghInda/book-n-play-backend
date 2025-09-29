import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsNumber, IsBoolean, IsArray, IsEnum, IsDateString, ValidateNested, Min, Max, IsMongoId, Matches, ArrayMinSize } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { Types } from 'mongoose';

// Time Slot DTO
export class TimeSlotDto {
    @ApiProperty({ example: '18:00', description: 'Start time in HH:MM format (24-hour)' })
    @IsNotEmpty()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Start time must be in HH:MM format' })
    startTime: string;

    @ApiProperty({ example: '19:00', description: 'End time in HH:MM format (24-hour)' })
    @IsNotEmpty()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'End time must be in HH:MM format' })
    endTime: string;
}

// Pricing Details DTO
export class PricingDetailsDto {
    @ApiProperty({ example: 1200, description: 'Base price for the slot' })
    @IsNumber()
    @Min(0)
    basePrice: number;

    @ApiProperty({ example: 'INR', description: 'Currency code', enum: ['INR', 'USD', 'EUR'] })
    @IsEnum(['INR', 'USD', 'EUR'])
    currency: string;

    @ApiProperty({ example: 10, description: 'Discount percentage (0-100)', required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    discountPercentage?: number;

    @ApiProperty({ example: 1.5, description: 'Peak hour price multiplier', required: false })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(3)
    peakHourMultiplier?: number;

    @ApiProperty({ example: 1.2, description: 'Weekend price multiplier', required: false })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(2)
    weekendMultiplier?: number;
}

// Booking Details DTO
export class BookingDetailsDto {
    @ApiProperty({ example: '507f1f77bcf86cd799439012', description: 'Player ID who booked', required: false })
    @IsOptional()
    @IsMongoId()
    playerId?: string;

    @ApiProperty({ example: 'John Doe', description: 'Player name', required: false })
    @IsOptional()
    @IsString()
    playerName?: string;

    @ApiProperty({ example: '+919876543210', description: 'Player phone number', required: false })
    @IsOptional()
    @Matches(/^\+91[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    playerPhone?: string;

    @ApiProperty({ example: 600, description: 'Advance amount paid', required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    advancePaid?: number;

    @ApiProperty({ example: 'upi', description: 'Payment method used', enum: ['card', 'upi', 'cash', 'wallet', 'netbanking'], required: false })
    @IsOptional()
    @IsEnum(['card', 'upi', 'cash', 'wallet', 'netbanking'])
    paymentMethod?: string;

    @ApiProperty({ example: 'paid', description: 'Payment status', enum: ['pending', 'paid', 'partially-paid', 'refunded'], required: false })
    @IsOptional()
    @IsEnum(['pending', 'paid', 'partially-paid', 'refunded'])
    paymentStatus?: string;

    @ApiProperty({ example: 'Need extra lighting for evening match', description: 'Special requests from player', required: false })
    @IsOptional()
    @IsString()
    specialRequests?: string;
}

// Create Slot DTO
export class CreateSlotDto {
    @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Venue ID where slot is created' })
    @IsNotEmpty()
    @IsMongoId()
    venue: string;

    @ApiProperty({ example: '2024-09-24', description: 'Date of the slot (YYYY-MM-DD format)' })
    @IsNotEmpty()
    @IsDateString()
    date: string;

    @ApiProperty({ type: TimeSlotDto, description: 'Time slot details' })
    @ValidateNested()
    @Type(() => TimeSlotDto)
    timeSlot: TimeSlotDto;

    @ApiProperty({ type: PricingDetailsDto, description: 'Pricing details for the slot' })
    @ValidateNested()
    @Type(() => PricingDetailsDto)
    pricing: PricingDetailsDto;

    @ApiProperty({
        example: 'football',
        description: 'Type of sport for this slot',
        enum: ['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport']
    })
    @IsEnum(['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'])
    sportType: string;

    @ApiProperty({ example: '11v11', description: 'Game format for this slot' })
    @IsNotEmpty()
    @IsString()
    gameFormat: string;

    @ApiProperty({ example: 22, description: 'Maximum number of players allowed' })
    @IsNumber()
    @Min(2)
    @Max(50)
    maxPlayers: number;

    @ApiProperty({ example: 10, description: 'Minimum number of players required' })
    @IsNumber()
    @Min(2)
    minPlayers: number;

    @ApiProperty({ example: false, description: 'Whether this is a recurring slot', required: false })
    @IsOptional()
    @IsBoolean()
    isRecurring?: boolean;

    @ApiProperty({ example: ['monday', 'wednesday', 'friday'], description: 'Recurring days if applicable', required: false })
    @IsOptional()
    @IsArray()
    @IsEnum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], { each: true })
    recurringDays?: string[];

    @ApiProperty({ example: '2024-12-31', description: 'End date for recurring slots', required: false })
    @IsOptional()
    @IsDateString()
    recurringEndDate?: string;

    @ApiProperty({ example: true, description: 'Whether advance booking is required', required: false })
    @IsOptional()
    @IsBoolean()
    advanceBookingRequired?: boolean;

    @ApiProperty({ example: 24, description: 'Minimum hours before slot time for booking', required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(168)
    minAdvanceHours?: number;

    @ApiProperty({ example: 72, description: 'Maximum hours before slot time for booking', required: false })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(8760)
    maxAdvanceHours?: number;

    @ApiProperty({ example: 'Extra lighting provided for evening matches', description: 'Additional notes about the slot', required: false })
    @IsOptional()
    @IsString()
    notes?: string;
}

// Create Bulk Slots DTO
export class CreateBulkSlotsDto {
    @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Venue ID where slots are created' })
    @IsNotEmpty()
    @IsMongoId()
    venue: string;

    @ApiProperty({ example: ['2024-09-24', '2024-09-25'], description: 'Array of dates for bulk slot creation' })
    @IsArray()
    @ArrayMinSize(1)
    @IsDateString({}, { each: true })
    dates: string[];

    @ApiProperty({ type: [TimeSlotDto], description: 'Array of time slots to create for each date' })
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => TimeSlotDto)
    timeSlots: TimeSlotDto[];

    @ApiProperty({ type: PricingDetailsDto, description: 'Pricing details for all slots' })
    @ValidateNested()
    @Type(() => PricingDetailsDto)
    pricing: PricingDetailsDto;

    @ApiProperty({
        example: 'football',
        description: 'Type of sport for these slots',
        enum: ['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport']
    })
    @IsEnum(['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'])
    sportType: string;

    @ApiProperty({ example: '11v11', description: 'Game format for these slots' })
    @IsNotEmpty()
    @IsString()
    gameFormat: string;

    @ApiProperty({ example: 22, description: 'Maximum number of players allowed' })
    @IsNumber()
    @Min(2)
    @Max(50)
    maxPlayers: number;

    @ApiProperty({ example: 10, description: 'Minimum number of players required' })
    @IsNumber()
    @Min(2)
    minPlayers: number;
}

// Update Slot DTO
export class UpdateSlotDto {
    @ApiProperty({ type: TimeSlotDto, description: 'Time slot details', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => TimeSlotDto)
    timeSlot?: TimeSlotDto;

    @ApiProperty({ type: PricingDetailsDto, description: 'Pricing details for the slot', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => PricingDetailsDto)
    pricing?: PricingDetailsDto;

    @ApiProperty({
        example: 'available',
        description: 'Current status of the slot',
        enum: ['available', 'booked', 'blocked', 'cancelled', 'completed'],
        required: false
    })
    @IsOptional()
    @IsEnum(['available', 'booked', 'blocked', 'cancelled', 'completed'])
    status?: string;

    @ApiProperty({ example: 22, description: 'Maximum number of players allowed', required: false })
    @IsOptional()
    @IsNumber()
    @Min(2)
    @Max(50)
    maxPlayers?: number;

    @ApiProperty({ example: 10, description: 'Minimum number of players required', required: false })
    @IsOptional()
    @IsNumber()
    @Min(2)
    minPlayers?: number;

    @ApiProperty({ example: 24, description: 'Minimum hours before slot time for booking', required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(168)
    minAdvanceHours?: number;

    @ApiProperty({ example: 72, description: 'Maximum hours before slot time for booking', required: false })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(8760)
    maxAdvanceHours?: number;

    @ApiProperty({ example: 'Extra lighting provided for evening matches', description: 'Additional notes about the slot', required: false })
    @IsOptional()
    @IsString()
    notes?: string;

    @ApiProperty({ example: true, description: 'Whether the slot is active', required: false })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}

// Book Slot DTO
export class BookSlotDto {
    @ApiProperty({ example: '507f1f77bcf86cd799439012', description: 'Player ID who is booking' })
    @IsNotEmpty()
    @IsMongoId()
    playerId: string;

    @ApiProperty({ example: 'John Doe', description: 'Player name' })
    @IsNotEmpty()
    @IsString()
    playerName: string;

    @ApiProperty({ example: '+919876543210', description: 'Player phone number' })
    @IsNotEmpty()
    @Matches(/^\+91[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    playerPhone: string;

    @ApiProperty({ example: 600, description: 'Advance amount to be paid' })
    @IsNumber()
    @Min(0)
    advancePaid: number;

    @ApiProperty({ example: 'upi', description: 'Payment method', enum: ['card', 'upi', 'cash', 'wallet', 'netbanking'] })
    @IsEnum(['card', 'upi', 'cash', 'wallet', 'netbanking'])
    paymentMethod: string;

    @ApiProperty({ example: 'Need extra lighting for evening match', description: 'Special requests from player', required: false })
    @IsOptional()
    @IsString()
    specialRequests?: string;
}

// Slot Query DTO
export class SlotQueryDto {
    @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Filter by venue ID', required: false })
    @IsOptional()
    @IsMongoId()
    venue?: string;

    @ApiProperty({ example: '2024-09-24', description: 'Filter by specific date', required: false })
    @IsOptional()
    @IsDateString()
    date?: string;

    @ApiProperty({ example: '2024-09-24', description: 'Filter slots from this date', required: false })
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @ApiProperty({ example: '2024-09-30', description: 'Filter slots until this date', required: false })
    @IsOptional()
    @IsDateString()
    endDate?: string;

    @ApiProperty({
        example: 'available',
        description: 'Filter by slot status',
        enum: ['available', 'booked', 'blocked', 'cancelled', 'completed'],
        required: false
    })
    @IsOptional()
    @IsEnum(['available', 'booked', 'blocked', 'cancelled', 'completed'])
    status?: string;

    @ApiProperty({
        example: 'football',
        description: 'Filter by sport type',
        enum: ['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'],
        required: false
    })
    @IsOptional()
    @IsEnum(['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'])
    sportType?: string;

    @ApiProperty({ example: '18:00', description: 'Filter slots starting from this time', required: false })
    @IsOptional()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Time must be in HH:MM format' })
    startTime?: string;

    @ApiProperty({ example: '21:00', description: 'Filter slots ending before this time', required: false })
    @IsOptional()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Time must be in HH:MM format' })
    endTime?: string;

    @ApiProperty({ example: 500, description: 'Filter slots with minimum price', required: false })
    @IsOptional()
    @Transform(({ value }) => parseFloat(value))
    @IsNumber()
    @Min(0)
    minPrice?: number;

    @ApiProperty({ example: 2000, description: 'Filter slots with maximum price', required: false })
    @IsOptional()
    @Transform(({ value }) => parseFloat(value))
    @IsNumber()
    @Min(0)
    maxPrice?: number;

    @ApiProperty({ example: '507f1f77bcf86cd799439013', description: 'Filter slots created by specific manager', required: false })
    @IsOptional()
    @IsMongoId()
    createdBy?: string;

    @ApiProperty({ example: true, description: 'Filter only active slots', required: false })
    @IsOptional()
    @Transform(({ value }) => value === 'true')
    @IsBoolean()
    isActive?: boolean;

    @ApiProperty({ example: true, description: 'Filter only bookable slots', required: false })
    @IsOptional()
    @Transform(({ value }) => value === 'true')
    @IsBoolean()
    onlyBookable?: boolean;

    @ApiProperty({ example: 10, description: 'Number of results per page', required: false })
    @IsOptional()
    @Transform(({ value }) => parseInt(value))
    @IsNumber()
    @Min(1)
    @Max(100)
    limit?: number;

    @ApiProperty({ example: 1, description: 'Page number', required: false })
    @IsOptional()
    @Transform(({ value }) => parseInt(value))
    @IsNumber()
    @Min(1)
    page?: number;

    @ApiProperty({ example: 'date', description: 'Sort by field', enum: ['date', 'price', 'time', 'created'], required: false })
    @IsOptional()
    @IsEnum(['date', 'price', 'time', 'created'])
    sortBy?: string;

    @ApiProperty({ example: 'asc', description: 'Sort order', enum: ['asc', 'desc'], required: false })
    @IsOptional()
    @IsEnum(['asc', 'desc'])
    sortOrder?: string;
}

// Manager Slots Stats DTO
export class ManagerSlotsStatsDto {
    @ApiProperty({ example: '2024-09-01', description: 'Start date for stats', required: false })
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @ApiProperty({ example: '2024-09-30', description: 'End date for stats', required: false })
    @IsOptional()
    @IsDateString()
    endDate?: string;

    @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Filter by venue ID', required: false })
    @IsOptional()
    @IsMongoId()
    venue?: string;
}

// Cancel Booking DTO
export class CancelBookingDto {
    @ApiProperty({ example: 'Player request for cancellation', description: 'Reason for cancellation' })
    @IsNotEmpty()
    @IsString()
    reason: string;

    @ApiProperty({ example: 'full', description: 'Type of refund', enum: ['full', 'partial', 'none'] })
    @IsEnum(['full', 'partial', 'none'])
    refundType: string;
}

// Update Payment Status DTO
export class UpdatePaymentStatusDto {
    @ApiProperty({ example: 'paid', description: 'New payment status', enum: ['pending', 'paid', 'partially-paid', 'refunded'] })
    @IsEnum(['pending', 'paid', 'partially-paid', 'refunded'])
    paymentStatus: string;

    @ApiProperty({ example: 1200, description: 'Total amount paid', required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    totalAmount?: number;

    @ApiProperty({ example: 'TXN123456789', description: 'Payment transaction ID', required: false })
    @IsOptional()
    @IsString()
    transactionId?: string;
}