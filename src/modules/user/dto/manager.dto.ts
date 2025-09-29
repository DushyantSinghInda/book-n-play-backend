import {
    IsString,
    IsEmail,
    IsOptional,
    IsEnum,
    IsDateString,
    IsBoolean,
    IsNumber,
    MinLength,
    MaxLength,
    Matches,
    IsNotEmpty,
    ValidateNested,
    IsObject,
    Min,
    Max
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreatePlayerDto, UpdatePlayerDto, PlayerResponseDto } from './player.dto';
import { BankAccountDetails } from '../schemas/manager.schema';
import { Gender, AuthProvider } from '../schemas/player.schema';

export class BankAccountDetailsDto {
    @ApiProperty({ example: '1234567890', description: 'Bank account number' })
    @IsString()
    @IsNotEmpty()
    @Matches(/^[0-9]{9,18}$/, { message: 'Invalid bank account number format' })
    accountNumber: string;

    @ApiProperty({ example: 'SBIN0001234', description: 'IFSC code' })
    @IsString()
    @IsNotEmpty()
    @Matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, { message: 'Invalid IFSC code format' })
    @Transform(({ value }) => value.toUpperCase())
    ifscCode: string;

    @ApiProperty({ example: 'State Bank of India', description: 'Bank name' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    @Transform(({ value }) => value.trim())
    bankName: string;

    @ApiProperty({ example: 'John Doe', description: 'Account holder name' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    @Transform(({ value }) => value.trim())
    accountHolderName: string;

    @ApiProperty({ example: 'savings', enum: ['savings', 'current'], description: 'Account type' })
    @IsEnum(['savings', 'current'])
    accountType: 'savings' | 'current';
}

export class CreateManagerDto extends CreatePlayerDto {
    @ApiProperty({ example: 'ABCDE1234F', description: 'PAN number' })
    @IsString()
    @IsNotEmpty()
    @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, { message: 'Invalid PAN number format' })
    @Transform(({ value }) => value.toUpperCase())
    panNumber: string;

    @ApiProperty({ example: 'manager@example.com', description: 'Email address (required for managers)' })
    @IsEmail()
    @IsNotEmpty()
    @Transform(({ value }) => value.toLowerCase().trim())
    declare email: string;

    @ApiPropertyOptional({ example: '+919876543211', description: 'Alternate contact number' })
    @IsOptional()
    @IsString()
    @Matches(/^(\+91|91)?[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    @Transform(({ value }) => {
        if (!value) return value;
        const cleaned = value.replace(/[^\d+]/g, '');
        if (cleaned.startsWith('+91')) return cleaned;
        if (cleaned.startsWith('91') && cleaned.length === 12) return '+' + cleaned;
        if (cleaned.length === 10) return '+91' + cleaned;
        return value;
    })
    alternateNumber?: string;

    @ApiPropertyOptional({ type: BankAccountDetailsDto, description: 'Bank account details' })
    @IsOptional()
    @ValidateNested()
    @Type(() => BankAccountDetailsDto)
    bankAccountDetails?: BankAccountDetailsDto;

    @ApiPropertyOptional({ example: 'Business owner with 5 years experience', description: 'Business description' })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    @Transform(({ value }) => value?.trim())
    businessDescription?: string;

    @ApiPropertyOptional({ example: '123 Business Street, City, State, ZIP', description: 'Business address' })
    @IsOptional()
    @IsString()
    @MaxLength(200)
    @Transform(({ value }) => value?.trim())
    businessAddress?: string;

    @ApiPropertyOptional({ example: 'Sports Complex Management', description: 'Type of business' })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    @Transform(({ value }) => value?.trim())
    businessType?: string;
}

export class UpdateManagerDto extends UpdatePlayerDto {
    @ApiPropertyOptional({ example: 'ABCDE1234F', description: 'PAN number' })
    @IsOptional()
    @IsString()
    @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, { message: 'Invalid PAN number format' })
    @Transform(({ value }) => value?.toUpperCase())
    panNumber?: string;

    @ApiPropertyOptional({ example: 'manager@example.com', description: 'Email address' })
    @IsOptional()
    @IsEmail()
    @Transform(({ value }) => value?.toLowerCase().trim())
    declare email?: string;

    @ApiPropertyOptional({ example: '+919876543211', description: 'Alternate contact number' })
    @IsOptional()
    @IsString()
    @Matches(/^(\+91|91)?[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    alternateNumber?: string;

    @ApiPropertyOptional({ type: BankAccountDetailsDto, description: 'Bank account details' })
    @IsOptional()
    @ValidateNested()
    @Type(() => BankAccountDetailsDto)
    bankAccountDetails?: BankAccountDetailsDto;

    @ApiPropertyOptional({ example: 'Business owner with 5 years experience', description: 'Business description' })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    @Transform(({ value }) => value?.trim())
    businessDescription?: string;

    @ApiPropertyOptional({ example: '123 Business Street, City, State, ZIP', description: 'Business address' })
    @IsOptional()
    @IsString()
    @MaxLength(200)
    @Transform(({ value }) => value?.trim())
    businessAddress?: string;

    @ApiPropertyOptional({ example: 'Sports Complex Management', description: 'Type of business' })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    @Transform(({ value }) => value?.trim())
    businessType?: string;

    @ApiPropertyOptional({ example: 'https://example.com/business-logo.jpg', description: 'Business logo URL' })
    @IsOptional()
    @IsString()
    businessLogo?: string;
}

export class UploadDocumentDto {
    @ApiProperty({ example: 'pan_card', enum: ['pan_card', 'bank_document', 'address_proof'], description: 'Document type' })
    @IsEnum(['pan_card', 'bank_document', 'address_proof'])
    documentType: 'pan_card' | 'bank_document' | 'address_proof';

    @ApiProperty({ example: 'https://example.com/documents/pan-card.jpg', description: 'Document URL' })
    @IsString()
    @IsNotEmpty()
    documentUrl: string;
}

export class VerifyManagerDto {
    @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Manager ID' })
    @IsString()
    @IsNotEmpty()
    managerId: string;

    @ApiProperty({ example: 'verified', enum: ['verified', 'rejected'], description: 'Verification status' })
    @IsEnum(['verified', 'rejected'])
    status: 'verified' | 'rejected';

    @ApiPropertyOptional({ example: 'All documents verified successfully', description: 'Verification notes' })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    verificationNotes?: string;
}

export class RateManagerDto {
    @ApiProperty({ example: 4.5, description: 'Rating (1-5)', minimum: 1, maximum: 5 })
    @IsNumber()
    @Min(1)
    @Max(5)
    rating: number;

    @ApiPropertyOptional({ example: 'Great service and well-maintained turfs', description: 'Review comment' })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    @Transform(({ value }) => value?.trim())
    comment?: string;
}

export class ManagerResponseDto extends PlayerResponseDto {
    @ApiProperty({ example: 'ABCDE1234F', description: 'PAN number (masked)' })
    panNumber: string;

    @ApiProperty({ example: false, description: 'Whether PAN is verified' })
    isPanVerified: boolean;

    @ApiProperty({ type: Object, description: 'Bank account details (masked)' })
    bankAccountDetails?: {
        accountNumber: string; // Will be masked
        ifscCode: string;
        bankName: string;
        accountHolderName: string;
        accountType: string;
    };

    @ApiProperty({ example: '+919876543211', description: 'Alternate contact number' })
    alternateNumber?: string;

    @ApiProperty({ example: 'pending', description: 'Verification status' })
    verificationStatus: string;

    @ApiProperty({ example: 'Business owner with 5 years experience', description: 'Business description' })
    businessDescription?: string;

    @ApiProperty({ example: '123 Business Street, City, State, ZIP', description: 'Business address' })
    businessAddress?: string;

    @ApiProperty({ example: 'Sports Complex Management', description: 'Type of business' })
    businessType?: string;

    @ApiProperty({ example: 'https://example.com/business-logo.jpg', description: 'Business logo URL' })
    businessLogo?: string;

    @ApiProperty({ example: 4.5, description: 'Average rating' })
    averageRating: number;

    @ApiProperty({ example: 25, description: 'Total ratings received' })
    totalRatings: number;

    @ApiProperty({ example: 150, description: 'Total turfs managed' })
    totalTurfs: number;

    @ApiProperty({ example: 1250, description: 'Total bookings received' })
    totalBookings: number;

    @ApiProperty({ example: true, description: 'Whether manager is approved' })
    isApproved: boolean;

    @ApiProperty({ example: '2024-01-01T10:00:00.000Z', description: 'Approval date' })
    approvedAt?: Date;

    @ApiProperty({ example: 'All documents verified successfully', description: 'Verification notes' })
    verificationNotes?: string;
}

export class ManagerListResponseDto {
    @ApiProperty({ type: [ManagerResponseDto], description: 'List of managers' })
    managers: ManagerResponseDto[];

    @ApiProperty({ example: 150, description: 'Total count of managers' })
    total: number;

    @ApiProperty({ example: 1, description: 'Current page' })
    page: number;

    @ApiProperty({ example: 20, description: 'Items per page' })
    limit: number;

    @ApiProperty({ example: 8, description: 'Total pages' })
    totalPages: number;
}

export class ManagerStatsDto {
    @ApiProperty({ example: 1250, description: 'Total managers registered' })
    totalManagers: number;

    @ApiProperty({ example: 950, description: 'Approved managers' })
    approvedManagers: number;

    @ApiProperty({ example: 200, description: 'Pending verification' })
    pendingVerification: number;

    @ApiProperty({ example: 100, description: 'Rejected applications' })
    rejectedApplications: number;

    @ApiProperty({ example: 85.5, description: 'Average manager rating' })
    averageRating: number;

    @ApiProperty({ example: 4500, description: 'Total turfs managed' })
    totalTurfs: number;

    @ApiProperty({ example: 125000, description: 'Total bookings processed' })
    totalBookings: number;
}

// Update Verification Status DTO
export class UpdateVerificationStatusDto {
    @ApiProperty({
        example: 'verified',
        description: 'New verification status',
        enum: ['pending', 'in_review', 'verified', 'rejected']
    })
    @IsString()
    @IsEnum(['pending', 'in_review', 'verified', 'rejected'])
    status: string;

    @ApiProperty({
        example: 'All documents verified successfully',
        description: 'Optional verification notes',
        required: false
    })
    @IsOptional()
    @IsString()
    notes?: string;
}