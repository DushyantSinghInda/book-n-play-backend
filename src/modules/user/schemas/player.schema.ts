import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import * as bcrypt from 'bcrypt';

export type PlayerDocument = Player & Document & {
    comparePassword(candidatePassword: string): Promise<boolean>;
    generateOTP(): string;
    verifyOTP(candidateOTP: string): boolean;
    clearOTP(): void;
    generateRefreshToken(): string;
    validateRefreshToken(candidateToken: string): boolean;
    revokeRefreshToken(): void;
    addBlacklistedToken(jti: string): void;
    isTokenBlacklisted(jti: string): boolean;
};

export enum Gender {
    MALE = 'male',
    FEMALE = 'female',
    OTHER = 'other',
}

export enum AuthProvider {
    OTP = 'otp',
    GOOGLE = 'google',
}

@Schema({ timestamps: true })
export class Player {
    @ApiProperty({ example: true, description: 'Whether the player account is active' })
    @Prop({ default: true })
    isActive: boolean;

    @ApiProperty({ example: false, description: 'Whether the player account is soft deleted' })
    @Prop({ default: false })
    isDeleted: boolean;

    @ApiProperty({ example: 'unique-session-key-123', description: 'Unique session key to prevent multiple logins' })
    @Prop({ required: false })
    uniqueKey?: string;

    @ApiProperty({ example: 'John', description: 'First name of the player' })
    @Prop({ required: true, trim: true, maxlength: 50 })
    firstName: string;

    @ApiProperty({ example: 'Doe', description: 'Last name of the player' })
    @Prop({ required: true, trim: true, maxlength: 50 })
    lastName: string;

    @ApiProperty({ example: '+919876543210', description: 'Mobile number of the player (primary identifier)' })
    @Prop({
        required: true,
        unique: true,
        match: /^(\+91|91)?[6-9]\d{9}$/ // Indian mobile number validation
    })
    mobileNumber: string;

    @ApiProperty({ example: 'hashed_password', description: 'Password hash (optional for OTP/Google auth)' })
    @Prop({ required: false, select: false }) // select: false to exclude from queries by default
    password?: string;

    @ApiProperty({ enum: Gender, example: Gender.MALE, description: 'Gender of the player' })
    @Prop({ enum: Gender, required: true })
    gender: Gender;

    @ApiProperty({ example: '1990-01-01', description: 'Date of birth' })
    @Prop({ required: true })
    dateOfBirth: Date;

    @ApiProperty({ enum: AuthProvider, example: AuthProvider.OTP, description: 'Primary authentication method' })
    @Prop({ enum: AuthProvider, default: AuthProvider.OTP })
    authProvider: AuthProvider;

    @ApiProperty({ example: 'google_user_id_123', description: 'Google user ID for Google auth' })
    @Prop({ required: false })
    googleId?: string;

    @ApiProperty({ example: 'john.doe@example.com', description: 'Email address (from Google auth or manual)' })
    @Prop({ required: false, lowercase: true, trim: true })
    email?: string;

    @ApiProperty({ example: 'https://example.com/profile.jpg', description: 'Profile picture URL' })
    @Prop({ required: false })
    profilePicture?: string;

    @ApiProperty({ example: '123456', description: 'OTP for mobile verification' })
    @Prop({ required: false, select: false })
    otp?: string;

    @ApiProperty({ example: '2024-01-01T10:00:00Z', description: 'OTP expiry time' })
    @Prop({ required: false, select: false })
    otpExpiry?: Date;

    @ApiProperty({ example: false, description: 'Whether mobile number is verified' })
    @Prop({ default: false })
    isMobileVerified: boolean;

    @ApiProperty({ example: false, description: 'Whether the player account is verified' })
    @Prop({ default: false })
    isVerified: boolean;

    @ApiProperty({ example: 'player', description: 'User role in the system' })
    @Prop({ default: 'player', enum: ['player', 'manager', 'admin'] })
    role: string;

    @ApiProperty({ example: false, description: 'Whether email is verified' })
    @Prop({ default: false })
    isEmailVerified: boolean;

    @ApiProperty({ example: '2024-01-01T10:00:00Z', description: 'Last login timestamp' })
    @Prop({ required: false })
    lastLogin?: Date;

    @ApiProperty({ example: 3, description: 'Number of failed login attempts' })
    @Prop({ default: 0 })
    failedLoginAttempts: number;

    @ApiProperty({ example: '2024-01-01T10:00:00Z', description: 'Account lock time after failed attempts' })
    @Prop({ required: false })
    accountLockedUntil?: Date;

    @ApiProperty({ example: 'refresh_token_hash', description: 'Hashed refresh token for secure token refresh' })
    @Prop({ required: false, select: false })
    refreshToken?: string;

    @ApiProperty({ example: '2024-01-01T10:00:00Z', description: 'Refresh token expiry time' })
    @Prop({ required: false, select: false })
    refreshTokenExpiry?: Date;

    @ApiProperty({ description: 'Array of blacklisted token JTIs (JWT IDs) for revoked access tokens' })
    @Prop({ type: [String], default: [], select: false })
    blacklistedTokens: string[];
}

export const PlayerSchema = SchemaFactory.createForClass(Player);

// Pre-save middleware to hash password
PlayerSchema.pre('save', async function (next) {
    const player = this as any; // Use any for mongoose document methods

    // Only hash password if it's modified and exists
    if (player.isModified('password') && player.password) {
        try {
            const saltRounds = 12;
            player.password = await bcrypt.hash(player.password, saltRounds);
        } catch (error) {
            return next(error);
        }
    }

    next();
});

// Method to compare password
PlayerSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
    const player = this as PlayerDocument;
    if (!player.password) return false;
    return bcrypt.compare(candidatePassword, player.password);
};

// Method to generate OTP
PlayerSchema.methods.generateOTP = function (): string {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    this.otp = otp;
    this.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    return otp;
};

// Method to verify OTP
PlayerSchema.methods.verifyOTP = function (candidateOTP: string): boolean {
    if (!this.otp || !this.otpExpiry) return false;
    if (new Date() > this.otpExpiry) return false;
    return this.otp === candidateOTP;
};

// Method to clear OTP
PlayerSchema.methods.clearOTP = function (): void {
    this.otp = undefined;
    this.otpExpiry = undefined;
};

// Method to generate refresh token
PlayerSchema.methods.generateRefreshToken = function (): string {
    const crypto = require('crypto');
    const refreshToken = crypto.randomBytes(32).toString('hex');
    const saltRounds = 12;

    // Hash the refresh token before storing
    this.refreshToken = bcrypt.hashSync(refreshToken, saltRounds);
    this.refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    return refreshToken; // Return the plain token to send to client
};

// Method to validate refresh token
PlayerSchema.methods.validateRefreshToken = function (candidateToken: string): boolean {
    if (!this.refreshToken || !this.refreshTokenExpiry) return false;
    if (new Date() > this.refreshTokenExpiry) return false;
    return bcrypt.compareSync(candidateToken, this.refreshToken);
};

// Method to revoke refresh token
PlayerSchema.methods.revokeRefreshToken = function (): void {
    this.refreshToken = undefined;
    this.refreshTokenExpiry = undefined;
};

// Method to add blacklisted token
PlayerSchema.methods.addBlacklistedToken = function (jti: string): void {
    if (!this.blacklistedTokens || !Array.isArray(this.blacklistedTokens)) {
        this.blacklistedTokens = [];
    }
    if (!this.blacklistedTokens.includes(jti)) {
        this.blacklistedTokens.push(jti);
        // Keep only last 50 blacklisted tokens to prevent unlimited growth
        if (this.blacklistedTokens.length > 50) {
            this.blacklistedTokens = this.blacklistedTokens.slice(-50);
        }
    }
};

// Method to check if token is blacklisted
PlayerSchema.methods.isTokenBlacklisted = function (jti: string): boolean {
    if (!this.blacklistedTokens || !Array.isArray(this.blacklistedTokens)) {
        return false;
    }
    return this.blacklistedTokens.includes(jti);
};

// Index for better query performance
PlayerSchema.index({ mobileNumber: 1 });
PlayerSchema.index({ email: 1 });
PlayerSchema.index({ googleId: 1 });
PlayerSchema.index({ isActive: 1, isDeleted: 1 });