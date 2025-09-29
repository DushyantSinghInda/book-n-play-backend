import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { Player, PlayerDocument } from './player.schema';
import { Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

export type ManagerDocument = Manager & Document & PlayerDocument & {
    updateRating(newRating: number): void;
    isFullyVerified(): boolean;
    addVenue(venueId: string): void;
    removeVenue(venueId: string): void;
    hasVenue(venueId: string): boolean;
    updateStats(): void;
    canCreateVenue(): boolean;
};

export interface BankAccountDetails {
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    accountHolderName: string;
    accountType: 'savings' | 'current';
}

@Schema({ timestamps: true })
export class Manager extends Player {
    @ApiProperty({ example: 'ABCDE1234F', description: 'PAN number of the manager' })
    @Prop({
        required: true,
        unique: true,
        uppercase: true,
        match: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/ // PAN validation regex
    })
    panNumber: string;

    @ApiProperty({ example: false, description: 'Whether PAN is verified' })
    @Prop({ default: false })
    isPanVerified: boolean;

    @ApiProperty({
        type: Object,
        example: {
            accountNumber: '1234567890',
            ifscCode: 'SBIN0001234',
            bankName: 'State Bank of India',
            accountHolderName: 'John Doe',
            accountType: 'savings'
        },
        description: 'Bank account details for payments'
    })
    @Prop({
        type: {
            accountNumber: {
                type: String,
                required: true,
                match: /^[0-9]{9,18}$/ // Bank account number validation
            },
            ifscCode: {
                type: String,
                required: true,
                uppercase: true,
                match: /^[A-Z]{4}0[A-Z0-9]{6}$/ // IFSC code validation
            },
            bankName: {
                type: String,
                required: true,
                maxlength: 100
            },
            accountHolderName: {
                type: String,
                required: true,
                maxlength: 100
            },
            accountType: {
                type: String,
                required: true,
                enum: ['savings', 'current']
            }
        },
        required: false
    })
    bankAccountDetails?: BankAccountDetails;

    @ApiProperty({ example: 'manager@example.com', description: 'Email address of the manager (required for managers)' })
    @Prop({
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ // Email validation
    })
    declare email: string;

    @ApiProperty({ example: '+919876543211', description: 'Alternate contact number' })
    @Prop({
        required: false,
        match: /^(\+91|91)?[6-9]\d{9}$/ // Indian mobile number validation
    })
    alternateNumber?: string;

    @ApiProperty({ example: 'https://example.com/documents/pan-card.jpg', description: 'PAN card document URL' })
    @Prop({ required: false })
    panCardDocument?: string;

    @ApiProperty({ example: 'https://example.com/documents/bank-passbook.jpg', description: 'Bank document URL' })
    @Prop({ required: false })
    bankDocument?: string;

    @ApiProperty({ example: 'https://example.com/documents/address-proof.jpg', description: 'Address proof document URL' })
    @Prop({ required: false })
    addressProofDocument?: string;

    @ApiProperty({ example: 'pending', description: 'Verification status of the manager' })
    @Prop({
        enum: ['pending', 'in_review', 'verified', 'rejected'],
        default: 'pending'
    })
    verificationStatus: string;

    @ApiProperty({ example: 'Business owner with 5 years experience', description: 'Business description or bio' })
    @Prop({ required: false, maxlength: 500 })
    businessDescription?: string;

    @ApiProperty({ example: '123 Business Street, City, State, ZIP', description: 'Business address' })
    @Prop({ required: false, maxlength: 200 })
    businessAddress?: string;

    @ApiProperty({ example: 'Sports Complex Management', description: 'Type of business' })
    @Prop({ required: false, maxlength: 100 })
    businessType?: string;

    @ApiProperty({ example: 'https://example.com/business-logo.jpg', description: 'Business logo URL' })
    @Prop({ required: false })
    businessLogo?: string;

    @ApiProperty({ example: 4.5, description: 'Average rating of the manager' })
    @Prop({ default: 0, min: 0, max: 5 })
    averageRating: number;

    @ApiProperty({ example: 25, description: 'Total number of ratings received' })
    @Prop({ default: 0, min: 0 })
    totalRatings: number;

    @ApiProperty({ example: 150, description: 'Total number of turfs managed' })
    @Prop({ default: 0, min: 0 })
    totalTurfs: number;

    @ApiProperty({ example: 1250, description: 'Total number of bookings received' })
    @Prop({ default: 0, min: 0 })
    totalBookings: number;

    @ApiProperty({ example: true, description: 'Whether the manager account is approved for managing turfs' })
    @Prop({ default: false })
    isApproved: boolean;

    @ApiProperty({ example: '2024-01-01T10:00:00Z', description: 'Date when the manager was approved' })
    @Prop({ required: false })
    approvedAt?: Date;

    @ApiProperty({ example: 'admin_user_id', description: 'ID of admin who approved the manager' })
    @Prop({ required: false })
    approvedBy?: string;

    @ApiProperty({ example: 'All documents verified successfully', description: 'Verification notes from admin' })
    @Prop({ required: false, maxlength: 500 })
    verificationNotes?: string;

    @ApiProperty({ example: ['507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012'], description: 'Array of venue IDs managed by this manager' })
    @Prop({
        type: [{ type: Types.ObjectId, ref: 'Venue' }],
        default: []
    })
    venues: Types.ObjectId[];

    @ApiProperty({ example: 5, description: 'Total number of venues managed' })
    @Prop({ default: 0, min: 0 })
    totalVenues: number;

    @ApiProperty({ example: 125, description: 'Total slots created across all venues' })
    @Prop({ default: 0, min: 0 })
    totalSlotsCreated: number;

    @ApiProperty({ example: 95, description: 'Total active slots' })
    @Prop({ default: 0, min: 0 })
    activeSlots: number;

    @ApiProperty({ example: 850000, description: 'Total revenue generated from bookings (in paise for INR)' })
    @Prop({ default: 0, min: 0 })
    totalRevenue: number;

    @ApiProperty({ example: 45000, description: 'Revenue for current month (in paise for INR)' })
    @Prop({ default: 0, min: 0 })
    monthlyRevenue: number;

    @ApiProperty({ example: '2024-09-23T10:30:00Z', description: 'Last time manager was active' })
    @Prop()
    lastActiveAt?: Date;

    @ApiProperty({ example: 'premium', description: 'Subscription plan of the manager', enum: ['basic', 'premium', 'enterprise'] })
    @Prop({
        enum: ['basic', 'premium', 'enterprise'],
        default: 'basic'
    })
    subscriptionPlan: string;

    @ApiProperty({ example: '2024-12-31T23:59:59Z', description: 'Subscription expiry date' })
    @Prop()
    subscriptionExpiresAt?: Date;
}

export const ManagerSchema = SchemaFactory.createForClass(Manager);

// Pre-save middleware to hash password (inherited from Player)
ManagerSchema.pre('save', async function (next) {
    const manager = this as any; // Use any for mongoose document methods

    // Ensure manager role is set
    if (!manager.role || manager.role === 'player') {
        manager.role = 'manager';
    }

    // Ensure email is required for managers
    if (!manager.email) {
        return next(new Error('Email is required for manager accounts'));
    }

    // Validate PAN number format
    if (manager.isModified('panNumber') && manager.panNumber) {
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panRegex.test(manager.panNumber)) {
            return next(new Error('Invalid PAN number format'));
        }
    }

    // Hash password if modified (inherited from Player)
    if (manager.isModified('password') && manager.password) {
        try {
            const saltRounds = 12;
            manager.password = await bcrypt.hash(manager.password, saltRounds);
        } catch (error) {
            return next(error);
        }
    }

    next();
});

// Method to calculate and update rating
ManagerSchema.methods.updateRating = function (newRating: number): void {
    const currentTotal = this.averageRating * this.totalRatings;
    this.totalRatings += 1;
    this.averageRating = (currentTotal + newRating) / this.totalRatings;
};

// Method to check if manager is fully verified
ManagerSchema.methods.isFullyVerified = function (): boolean {
    return this.isPanVerified &&
        this.isMobileVerified &&
        this.isEmailVerified &&
        this.verificationStatus === 'verified' &&
        this.isApproved;
};

// Method to add a venue to manager's portfolio
ManagerSchema.methods.addVenue = function (venueId: string): void {
    if (!this.hasVenue(venueId)) {
        this.venues.push(new Types.ObjectId(venueId));
        this.totalVenues = this.venues.length;
    }
};

// Method to remove a venue from manager's portfolio
ManagerSchema.methods.removeVenue = function (venueId: string): void {
    this.venues = this.venues.filter(id => id.toString() !== venueId);
    this.totalVenues = this.venues.length;
};

// Method to check if manager has a specific venue
ManagerSchema.methods.hasVenue = function (venueId: string): boolean {
    return this.venues.some(id => id.toString() === venueId);
};

// Method to update manager statistics
ManagerSchema.methods.updateStats = function (): void {
    this.lastActiveAt = new Date();
    this.totalVenues = this.venues.length;
};

// Method to check if manager can create a venue based on subscription
ManagerSchema.methods.canCreateVenue = function (): boolean {
    const limits = {
        basic: 2,
        premium: 10,
        enterprise: 50
    };

    const limit = limits[this.subscriptionPlan as keyof typeof limits] || 1;
    return this.totalVenues < limit;
};

// ========== Inherited Player Methods ==========
// Method to compare password (inherited from Player)
ManagerSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
    const manager = this as ManagerDocument;
    if (!manager.password) return false;
    return bcrypt.compare(candidatePassword, manager.password);
};

// Method to generate OTP (inherited from Player)
ManagerSchema.methods.generateOTP = function (): string {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    this.otp = otp;
    this.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    return otp;
};

// Method to verify OTP (inherited from Player)
ManagerSchema.methods.verifyOTP = function (candidateOTP: string): boolean {
    if (!this.otp || !this.otpExpiry) return false;
    if (new Date() > this.otpExpiry) return false;
    return this.otp === candidateOTP;
};

// Method to clear OTP (inherited from Player)
ManagerSchema.methods.clearOTP = function (): void {
    this.otp = undefined;
    this.otpExpiry = undefined;
};

// Method to generate refresh token (inherited from Player)
ManagerSchema.methods.generateRefreshToken = function (): string {
    const refreshToken = crypto.randomBytes(32).toString('hex');
    const saltRounds = 12;

    // Hash the refresh token before storing
    this.refreshToken = bcrypt.hashSync(refreshToken, saltRounds);
    this.refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    return refreshToken; // Return the plain token to send to client
};

// Method to validate refresh token (inherited from Player)
ManagerSchema.methods.validateRefreshToken = function (candidateToken: string): boolean {
    if (!this.refreshToken || !this.refreshTokenExpiry) return false;
    if (new Date() > this.refreshTokenExpiry) return false;
    return bcrypt.compareSync(candidateToken, this.refreshToken);
};

// Method to revoke refresh token (inherited from Player)
ManagerSchema.methods.revokeRefreshToken = function (): void {
    this.refreshToken = undefined;
    this.refreshTokenExpiry = undefined;
};

// Method to add blacklisted token (inherited from Player)
ManagerSchema.methods.addBlacklistedToken = function (jti: string): void {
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

// Method to check if token is blacklisted (inherited from Player)
ManagerSchema.methods.isTokenBlacklisted = function (jti: string): boolean {
    if (!this.blacklistedTokens || !Array.isArray(this.blacklistedTokens)) {
        return false;
    }
    return this.blacklistedTokens.includes(jti);
};

// Indexes for better query performance
ManagerSchema.index({ panNumber: 1 });
ManagerSchema.index({ email: 1 });
ManagerSchema.index({ verificationStatus: 1 });
ManagerSchema.index({ isApproved: 1 });
ManagerSchema.index({ averageRating: -1 }); // For sorting by rating
ManagerSchema.index({ totalBookings: -1 }); // For sorting by popularity
ManagerSchema.index({ venues: 1 }); // For venue-related queries
ManagerSchema.index({ subscriptionPlan: 1 }); // For subscription queries
ManagerSchema.index({ totalRevenue: -1 }); // For revenue sorting