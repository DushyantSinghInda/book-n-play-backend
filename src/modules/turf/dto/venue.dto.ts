import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsNumber, IsBoolean, IsArray, IsEnum, IsDateString, ValidateNested, Min, Max, IsEmail, IsPhoneNumber, Matches, ArrayMinSize, IsObject } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { Types } from 'mongoose';

// Address DTO
export class AddressDto {
    @ApiProperty({ example: '123 Sports Complex Road', description: 'Street address' })
    @IsNotEmpty()
    @IsString()
    street: string;

    @ApiProperty({ example: 'Sector 45', description: 'Area or locality' })
    @IsNotEmpty()
    @IsString()
    area: string;

    @ApiProperty({ example: 'Gurgaon', description: 'City name' })
    @IsNotEmpty()
    @IsString()
    city: string;

    @ApiProperty({ example: 'Haryana', description: 'State name' })
    @IsNotEmpty()
    @IsString()
    state: string;

    @ApiProperty({ example: '122003', description: 'Postal/ZIP code' })
    @IsNotEmpty()
    @Matches(/^[0-9]{6}$/, { message: 'Pincode must be 6 digits' })
    pincode: string;

    @ApiProperty({ example: 'Near Metro Station', description: 'Landmark for easy location', required: false })
    @IsOptional()
    @IsString()
    landmark?: string;
}

// Coordinates DTO
export class CoordinatesDto {
    @ApiProperty({ example: 28.4595, description: 'Latitude coordinate' })
    @IsNotEmpty()
    @IsNumber()
    @Min(-90)
    @Max(90)
    latitude: number;

    @ApiProperty({ example: 77.0266, description: 'Longitude coordinate' })
    @IsNotEmpty()
    @IsNumber()
    @Min(-180)
    @Max(180)
    longitude: number;
}

// Contact Details DTO
export class ContactDetailsDto {
    @ApiProperty({ example: '+919876543210', description: 'Primary phone number' })
    @IsNotEmpty()
    @Matches(/^\+91[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    phone: string;

    @ApiProperty({ example: '+911234567890', description: 'Alternate phone number', required: false })
    @IsOptional()
    @Matches(/^\+91[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    alternatePhone?: string;

    @ApiProperty({ example: 'elite@sportsarena.com', description: 'Email address', required: false })
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiProperty({ example: '+919876543210', description: 'WhatsApp number', required: false })
    @IsOptional()
    @Matches(/^\+91[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    whatsapp?: string;
}

// Age Restrictions DTO
export class AgeRestrictionsDto {
    @ApiProperty({ example: 12, description: 'Minimum age allowed', required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    minAge?: number;

    @ApiProperty({ example: 60, description: 'Maximum age allowed', required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    maxAge?: number;
}

// Venue Rules DTO
export class VenueRulesDto {
    @ApiProperty({ example: false, description: 'Is smoking allowed' })
    @IsBoolean()
    smokingAllowed: boolean;

    @ApiProperty({ example: false, description: 'Is alcohol allowed' })
    @IsBoolean()
    alcoholAllowed: boolean;

    @ApiProperty({ example: false, description: 'Are pets allowed' })
    @IsBoolean()
    petsAllowed: boolean;

    @ApiProperty({ example: ['sports wear', 'non-marking shoes'], description: 'Dress code requirements' })
    @IsArray()
    @IsString({ each: true })
    dressCodes: string[];

    @ApiProperty({ type: AgeRestrictionsDto, description: 'Age restrictions if any', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => AgeRestrictionsDto)
    ageRestrictions?: AgeRestrictionsDto;

    @ApiProperty({ example: ['football', 'goalposts', 'corner flags'], description: 'Equipment provided by venue' })
    @IsArray()
    @IsString({ each: true })
    equipmentProvided: string[];

    @ApiProperty({ example: ['No spitting on ground', 'Respect other players'], description: 'Custom rules for the venue' })
    @IsArray()
    @IsString({ each: true })
    customRules: string[];
}

// Refund Percentage DTO
export class RefundPercentageDto {
    @ApiProperty({ example: 100, description: 'Free cancellation refund percentage' })
    @IsNumber()
    @Min(0)
    @Max(100)
    free: number;

    @ApiProperty({ example: 50, description: 'Partial refund percentage' })
    @IsNumber()
    @Min(0)
    @Max(100)
    partial: number;
}

// Cancellation Policy DTO
export class CancellationPolicyDto {
    @ApiProperty({ example: 24, description: 'Hours before slot for free cancellation' })
    @IsNumber()
    @Min(0)
    freeUntilHours: number;

    @ApiProperty({ example: 6, description: 'Hours before slot for partial refund' })
    @IsNumber()
    @Min(0)
    partialRefundUntilHours: number;

    @ApiProperty({ type: RefundPercentageDto, description: 'Refund percentages' })
    @ValidateNested()
    @Type(() => RefundPercentageDto)
    refundPercentage: RefundPercentageDto;
}

// Reschedule Policy DTO
export class ReschedulePolicyDto {
    @ApiProperty({ example: 2, description: 'Number of times reschedule is allowed' })
    @IsNumber()
    @Min(0)
    allowedTimes: number;

    @ApiProperty({ example: 12, description: 'Hours before slot for free reschedule' })
    @IsNumber()
    @Min(0)
    freeUntilHours: number;
}

// Payment Policy DTO
export class PaymentPolicyDto {
    @ApiProperty({ example: true, description: 'Is advance payment required' })
    @IsBoolean()
    advanceRequired: boolean;

    @ApiProperty({ example: 50, description: 'Advance payment percentage' })
    @IsNumber()
    @Min(0)
    @Max(100)
    advancePercentage: number;

    @ApiProperty({ example: ['card', 'upi', 'cash'], description: 'Accepted payment methods' })
    @IsArray()
    @IsEnum(['card', 'upi', 'cash', 'wallet', 'netbanking'], { each: true })
    acceptedMethods: string[];
}

// Group Size Policy DTO
export class GroupSizePolicyDto {
    @ApiProperty({ example: 10, description: 'Minimum number of players' })
    @IsNumber()
    @Min(1)
    minPlayers: number;

    @ApiProperty({ example: 22, description: 'Maximum number of players' })
    @IsNumber()
    @Min(1)
    maxPlayers: number;

    @ApiProperty({ example: 50, description: 'Additional charge per extra player', required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    additionalChargePerExtraPlayer?: number;
}

// Venue Policies DTO
export class VenuePoliciesDto {
    @ApiProperty({ type: CancellationPolicyDto, description: 'Cancellation policy' })
    @ValidateNested()
    @Type(() => CancellationPolicyDto)
    cancellationPolicy: CancellationPolicyDto;

    @ApiProperty({ type: ReschedulePolicyDto, description: 'Reschedule policy' })
    @ValidateNested()
    @Type(() => ReschedulePolicyDto)
    reschedulePolicy: ReschedulePolicyDto;

    @ApiProperty({ type: PaymentPolicyDto, description: 'Payment policy' })
    @ValidateNested()
    @Type(() => PaymentPolicyDto)
    paymentPolicy: PaymentPolicyDto;

    @ApiProperty({ type: GroupSizePolicyDto, description: 'Group size policy' })
    @ValidateNested()
    @Type(() => GroupSizePolicyDto)
    groupSizePolicy: GroupSizePolicyDto;
}

// Venue Amenities DTO
export class VenueAmenitiesDto {
    @ApiProperty({ example: true, description: 'Is parking available' })
    @IsBoolean()
    parkingAvailable: boolean;

    @ApiProperty({ example: 50, description: 'Parking capacity', required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    parkingCapacity?: number;

    @ApiProperty({ example: true, description: 'Are change rooms available' })
    @IsBoolean()
    changeRooms: boolean;

    @ApiProperty({ example: true, description: 'Are washrooms available' })
    @IsBoolean()
    washrooms: boolean;

    @ApiProperty({ example: true, description: 'Is water facility available' })
    @IsBoolean()
    waterFacility: boolean;

    @ApiProperty({ example: true, description: 'Is first aid available' })
    @IsBoolean()
    firstAid: boolean;

    @ApiProperty({ example: false, description: 'Is cafeteria available' })
    @IsBoolean()
    cafeteria: boolean;

    @ApiProperty({ example: true, description: 'Are lockers available' })
    @IsBoolean()
    lockers: boolean;

    @ApiProperty({ example: true, description: 'Are shower facilities available' })
    @IsBoolean()
    shower: boolean;

    @ApiProperty({ example: true, description: 'Is lighting available' })
    @IsBoolean()
    lighting: boolean;

    @ApiProperty({ example: true, description: 'Is CCTV available' })
    @IsBoolean()
    cctv: boolean;

    @ApiProperty({ example: true, description: 'Is security available' })
    @IsBoolean()
    security: boolean;
}

// Create Venue DTO
export class CreateVenueDto {
    @ApiProperty({ example: 'Elite Sports Arena', description: 'Name of the venue' })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({ example: 'Premium football and cricket facility in the heart of the city', description: 'Description of the venue' })
    @IsNotEmpty()
    @IsString()
    description: string;

    @ApiProperty({ type: AddressDto, description: 'Complete address of the venue' })
    @ValidateNested()
    @Type(() => AddressDto)
    address: AddressDto;

    @ApiProperty({ type: CoordinatesDto, description: 'GPS coordinates of the venue' })
    @ValidateNested()
    @Type(() => CoordinatesDto)
    coordinates: CoordinatesDto;

    @ApiProperty({ type: ContactDetailsDto, description: 'Contact details of the venue' })
    @ValidateNested()
    @Type(() => ContactDetailsDto)
    contactDetails: ContactDetailsDto;

    @ApiProperty({ type: VenueRulesDto, description: 'Rules and guidelines for the venue' })
    @ValidateNested()
    @Type(() => VenueRulesDto)
    rules: VenueRulesDto;

    @ApiProperty({ type: VenuePoliciesDto, description: 'Policies for cancellation, rescheduling, and payments' })
    @ValidateNested()
    @Type(() => VenuePoliciesDto)
    policies: VenuePoliciesDto;

    @ApiProperty({ type: VenueAmenitiesDto, description: 'Available amenities at the venue' })
    @ValidateNested()
    @Type(() => VenueAmenitiesDto)
    amenities: VenueAmenitiesDto;

    @ApiProperty({
        example: 'football',
        description: 'Type of sport/activity',
        enum: ['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport']
    })
    @IsEnum(['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'])
    sportType: string;

    @ApiProperty({ example: ['5v5', '7v7', '11v11'], description: 'Supported game formats' })
    @IsArray()
    @ArrayMinSize(1)
    @IsString({ each: true })
    gameFormats: string[];

    @ApiProperty({ example: ['https://venue.com/image1.jpg'], description: 'Venue images', required: false })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    images?: string[];
}

// Update Venue DTO
export class UpdateVenueDto {
    @ApiProperty({ example: 'Elite Sports Arena', description: 'Name of the venue', required: false })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiProperty({ example: 'Premium football and cricket facility in the heart of the city', description: 'Description of the venue', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ type: AddressDto, description: 'Complete address of the venue', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => AddressDto)
    address?: AddressDto;

    @ApiProperty({ type: CoordinatesDto, description: 'GPS coordinates of the venue', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => CoordinatesDto)
    coordinates?: CoordinatesDto;

    @ApiProperty({ type: ContactDetailsDto, description: 'Contact details of the venue', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => ContactDetailsDto)
    contactDetails?: ContactDetailsDto;

    @ApiProperty({ type: VenueRulesDto, description: 'Rules and guidelines for the venue', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => VenueRulesDto)
    rules?: VenueRulesDto;

    @ApiProperty({ type: VenuePoliciesDto, description: 'Policies for cancellation, rescheduling, and payments', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => VenuePoliciesDto)
    policies?: VenuePoliciesDto;

    @ApiProperty({ type: VenueAmenitiesDto, description: 'Available amenities at the venue', required: false })
    @IsOptional()
    @ValidateNested()
    @Type(() => VenueAmenitiesDto)
    amenities?: VenueAmenitiesDto;

    @ApiProperty({
        example: 'football',
        description: 'Type of sport/activity',
        enum: ['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'],
        required: false
    })
    @IsOptional()
    @IsEnum(['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'])
    sportType?: string;

    @ApiProperty({ example: ['5v5', '7v7', '11v11'], description: 'Supported game formats', required: false })
    @IsOptional()
    @IsArray()
    @ArrayMinSize(1)
    @IsString({ each: true })
    gameFormats?: string[];

    @ApiProperty({ example: ['https://venue.com/image1.jpg'], description: 'Venue images', required: false })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    images?: string[];

    @ApiProperty({
        example: 'active',
        description: 'Current status of the venue',
        enum: ['active', 'inactive', 'under-maintenance', 'permanently-closed'],
        required: false
    })
    @IsOptional()
    @IsEnum(['active', 'inactive', 'under-maintenance', 'permanently-closed'])
    status?: string;
}

// Venue Query DTO
export class VenueQueryDto {
    @ApiProperty({ example: 'football', description: 'Filter by sport type', required: false })
    @IsOptional()
    @IsEnum(['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'])
    sportType?: string;

    @ApiProperty({ example: 'Gurgaon', description: 'Filter by city', required: false })
    @IsOptional()
    @IsString()
    city?: string;

    @ApiProperty({ example: 'Haryana', description: 'Filter by state', required: false })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiProperty({ example: 28.4595, description: 'Latitude for location-based search', required: false })
    @IsOptional()
    @IsNumber()
    @Min(-90)
    @Max(90)
    latitude?: number;

    @ApiProperty({ example: 77.0266, description: 'Longitude for location-based search', required: false })
    @IsOptional()
    @IsNumber()
    @Min(-180)
    @Max(180)
    longitude?: number;

    @ApiProperty({ example: 10, description: 'Search radius in kilometers', required: false })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(100)
    radius?: number;

    @ApiProperty({ example: 4, description: 'Minimum rating filter', required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(5)
    minRating?: number;

    @ApiProperty({ example: 'Elite', description: 'Search by venue name', required: false })
    @IsOptional()
    @IsString()
    search?: string;

    @ApiProperty({ example: 10, description: 'Number of results per page', required: false })
    @IsOptional()
    @Transform(({ value }) => parseInt(value))
    @IsNumber()
    @Min(1)
    @Max(50)
    limit?: number;

    @ApiProperty({ example: 1, description: 'Page number', required: false })
    @IsOptional()
    @Transform(({ value }) => parseInt(value))
    @IsNumber()
    @Min(1)
    page?: number;

    @ApiProperty({ example: 'rating', description: 'Sort by field', enum: ['rating', 'distance', 'price', 'name'], required: false })
    @IsOptional()
    @IsEnum(['rating', 'distance', 'price', 'name'])
    sortBy?: string;

    @ApiProperty({ example: 'desc', description: 'Sort order', enum: ['asc', 'desc'], required: false })
    @IsOptional()
    @IsEnum(['asc', 'desc'])
    sortOrder?: string;
}

// Rate Venue DTO
export class RateVenueDto {
    @ApiProperty({ example: 4.5, description: 'Rating for the venue (1-5)' })
    @IsNumber()
    @Min(1)
    @Max(5)
    rating: number;

    @ApiProperty({ example: 'Great facility with excellent maintenance', description: 'Review comment', required: false })
    @IsOptional()
    @IsString()
    comment?: string;
}

// Update Venue Status DTO
export class UpdateVenueStatusDto {
    @ApiProperty({ example: true, description: 'Whether the venue should be active' })
    @IsBoolean()
    isActive: boolean;
}

// Venue Verification DTO
export class VenueVerificationDto {
    @ApiProperty({ example: true, description: 'Whether the venue is verified' })
    @IsBoolean()
    isVerified: boolean;

    @ApiProperty({ example: 'Venue meets all requirements', description: 'Verification notes', required: false })
    @IsOptional()
    @IsString()
    verificationNotes?: string;
}