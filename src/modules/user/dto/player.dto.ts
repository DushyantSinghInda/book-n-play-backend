import {
    IsString,
    IsEmail,
    IsOptional,
    IsEnum,
    IsDateString,
    IsBoolean,
    IsPhoneNumber,
    MinLength,
    MaxLength,
    Matches,
    IsNotEmpty,
    ValidateNested,
    IsNumberString
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Gender, AuthProvider } from '../schemas/player.schema';

export class CreatePlayerDto {
    @ApiProperty({ example: 'John', description: 'First name of the player' })
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(50)
    @Transform(({ value }) => value.trim())
    firstName: string;

    @ApiProperty({ example: 'Doe', description: 'Last name of the player' })
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(50)
    @Transform(({ value }) => value.trim())
    lastName: string;

    @ApiProperty({ example: '+919876543210', description: 'Mobile number (primary identifier)' })
    @IsString()
    @IsNotEmpty()
    @Matches(/^(\+91|91)?[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    @Transform(({ value }) => {
        // Normalize phone number
        const cleaned = value.replace(/[^\d+]/g, '');
        if (cleaned.startsWith('+91')) return cleaned;
        if (cleaned.startsWith('91') && cleaned.length === 12) return '+' + cleaned;
        if (cleaned.length === 10) return '+91' + cleaned;
        return value;
    })
    mobileNumber: string;

    @ApiPropertyOptional({ description: 'Password (optional for OTP/Google auth)' })
    @IsOptional()
    @IsString()
    @MinLength(8)
    @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, {
        message: 'Password must contain at least 8 characters with uppercase, lowercase, number, and special character'
    })
    password?: string;

    @ApiProperty({ enum: Gender, example: Gender.MALE, description: 'Gender' })
    @IsEnum(Gender)
    gender: Gender;

    @ApiProperty({ example: '1990-01-01', description: 'Date of birth (YYYY-MM-DD)' })
    @IsDateString()
    dateOfBirth: string;

    @ApiPropertyOptional({ enum: AuthProvider, example: AuthProvider.OTP, description: 'Authentication provider' })
    @IsOptional()
    @IsEnum(AuthProvider)
    authProvider?: AuthProvider;

    @ApiPropertyOptional({ example: 'john.doe@example.com', description: 'Email address' })
    @IsOptional()
    @IsEmail()
    @Transform(({ value }) => value?.toLowerCase().trim())
    email?: string;

    @ApiPropertyOptional({ example: 'google_user_id_123', description: 'Google user ID for Google auth' })
    @IsOptional()
    @IsString()
    googleId?: string;
}

export class UpdatePlayerDto {
    @ApiPropertyOptional({ example: 'John', description: 'First name of the player' })
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(50)
    @Transform(({ value }) => value?.trim())
    firstName?: string;

    @ApiPropertyOptional({ example: 'Doe', description: 'Last name of the player' })
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(50)
    @Transform(({ value }) => value?.trim())
    lastName?: string;

    @ApiPropertyOptional({ enum: Gender, example: Gender.MALE, description: 'Gender' })
    @IsOptional()
    @IsEnum(Gender)
    gender?: Gender;

    @ApiPropertyOptional({ example: '1990-01-01', description: 'Date of birth (YYYY-MM-DD)' })
    @IsOptional()
    @IsDateString()
    dateOfBirth?: string;

    @ApiPropertyOptional({ example: 'john.doe@example.com', description: 'Email address' })
    @IsOptional()
    @IsEmail()
    @Transform(({ value }) => value?.toLowerCase().trim())
    email?: string;

    @ApiPropertyOptional({ example: 'https://example.com/profile.jpg', description: 'Profile picture URL' })
    @IsOptional()
    @IsString()
    profilePicture?: string;
}

export class LoginWithOTPDto {
    @ApiProperty({ example: '+919876543210', description: 'Mobile number' })
    @IsString()
    @IsNotEmpty()
    @Matches(/^(\+91|91)?[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    @Transform(({ value }) => {
        const cleaned = value.replace(/[^\d+]/g, '');
        if (cleaned.startsWith('+91')) return cleaned;
        if (cleaned.startsWith('91') && cleaned.length === 12) return '+' + cleaned;
        if (cleaned.length === 10) return '+91' + cleaned;
        return value;
    })
    mobileNumber: string;
}

export class VerifyOTPDto {
    @ApiProperty({ example: '+919876543210', description: 'Mobile number' })
    @IsString()
    @IsNotEmpty()
    @Matches(/^(\+91|91)?[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    mobileNumber: string;

    @ApiProperty({ example: '123456', description: '6-digit OTP' })
    @IsString()
    @IsNotEmpty()
    @Matches(/^\d{6}$/, { message: 'OTP must be 6 digits' })
    otp: string;
}

export class LoginWithPasswordDto {
    @ApiProperty({ example: '+919876543210', description: 'Mobile number' })
    @IsString()
    @IsNotEmpty()
    @Matches(/^(\+91|91)?[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    mobileNumber: string;

    @ApiProperty({ example: 'password123', description: 'Password' })
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    password: string;
}

export class GoogleAuthDto {
    @ApiProperty({ example: 'google_access_token', description: 'Google access token' })
    @IsString()
    @IsNotEmpty()
    accessToken: string;

    @ApiPropertyOptional({ example: '+919876543210', description: 'Mobile number to link account' })
    @IsOptional()
    @IsString()
    @Matches(/^(\+91|91)?[6-9]\d{9}$/, { message: 'Invalid Indian mobile number format' })
    mobileNumber?: string;
}

export class ChangePasswordDto {
    @ApiProperty({ example: 'oldPassword123', description: 'Current password' })
    @IsString()
    @IsNotEmpty()
    currentPassword: string;

    @ApiProperty({ example: 'newPassword123', description: 'New password' })
    @IsString()
    @MinLength(8)
    @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, {
        message: 'Password must contain at least 8 characters with uppercase, lowercase, number, and special character'
    })
    newPassword: string;
}

export class PlayerResponseDto {
    @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Player ID' })
    _id: string;

    @ApiProperty({ example: 'John', description: 'First name' })
    firstName: string;

    @ApiProperty({ example: 'Doe', description: 'Last name' })
    lastName: string;

    @ApiProperty({ example: '+919876543210', description: 'Mobile number' })
    mobileNumber: string;

    @ApiProperty({ enum: Gender, example: Gender.MALE, description: 'Gender' })
    gender: Gender;

    @ApiProperty({ example: '1990-01-01T00:00:00.000Z', description: 'Date of birth' })
    dateOfBirth: Date;

    @ApiProperty({ example: 'john.doe@example.com', description: 'Email address' })
    email?: string;

    @ApiProperty({ example: 'https://example.com/profile.jpg', description: 'Profile picture URL' })
    profilePicture?: string;

    @ApiProperty({ example: true, description: 'Whether account is active' })
    isActive: boolean;

    @ApiProperty({ example: true, description: 'Whether mobile is verified' })
    isMobileVerified: boolean;

    @ApiProperty({ example: false, description: 'Whether email is verified' })
    isEmailVerified: boolean;

    @ApiProperty({ enum: AuthProvider, example: AuthProvider.OTP, description: 'Auth provider' })
    authProvider: AuthProvider;

    @ApiProperty({ example: '2024-01-01T10:00:00.000Z', description: 'Last login time' })
    lastLogin?: Date;

    @ApiProperty({ example: '2024-01-01T10:00:00.000Z', description: 'Created at' })
    createdAt: Date;

    @ApiProperty({ example: '2024-01-01T10:00:00.000Z', description: 'Updated at' })
    updatedAt: Date;
}