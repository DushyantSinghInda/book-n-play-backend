import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export interface TimeSlot {
    startTime: string; // Format: "HH:MM" (24-hour format)
    endTime: string;   // Format: "HH:MM" (24-hour format)
}

export interface PricingDetails {
    basePrice: number;
    currency: string;
    discountPercentage?: number;
    discountedPrice?: number;
    peakHourMultiplier?: number; // e.g., 1.5 for 50% extra during peak hours
    weekendMultiplier?: number;  // e.g., 1.2 for 20% extra on weekends
}

export interface BookingDetails {
    playerId?: Types.ObjectId;
    playerName?: string;
    playerPhone?: string;
    bookingId?: string;
    bookedAt?: Date;
    advancePaid?: number;
    totalAmount?: number;
    paymentMethod?: string;
    paymentStatus?: 'pending' | 'paid' | 'partially-paid' | 'refunded';
    specialRequests?: string;
}

@Schema({ timestamps: true })
export class Slot {
    @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Reference to the venue' })
    @Prop({
        required: true,
        type: Types.ObjectId,
        ref: 'Venue',
        index: true
    })
    venue: Types.ObjectId;

    @ApiProperty({ example: '2024-09-24', description: 'Date of the slot (YYYY-MM-DD format)' })
    @Prop({
        required: true,
        type: Date,
        index: true,
        validate: {
            validator: function (date: Date) {
                // Must be today or a future date
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return date >= today;
            },
            message: 'Slot date cannot be in the past'
        }
    })
    date: Date;

    @ApiProperty({
        type: Object,
        example: { startTime: "18:00", endTime: "19:00" },
        description: 'Time slot details'
    })
    @Prop({
        required: true,
        type: {
            startTime: {
                type: String,
                required: true,
                match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/ // HH:MM format validation
            },
            endTime: {
                type: String,
                required: true,
                match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/ // HH:MM format validation
            }
        },
        validate: {
            validator: function (timeSlot: TimeSlot) {
                const start = timeSlot.startTime.split(':').map(Number);
                const end = timeSlot.endTime.split(':').map(Number);
                const startMinutes = start[0] * 60 + start[1];
                const endMinutes = end[0] * 60 + end[1];
                return endMinutes > startMinutes;
            },
            message: 'End time must be after start time'
        }
    })
    timeSlot: TimeSlot;

    @ApiProperty({ example: 60, description: 'Duration of the slot in minutes' })
    @Prop({
        required: true,
        type: Number,
        min: 30, // Minimum 30 minutes
        max: 480, // Maximum 8 hours
        validate: {
            validator: function (this: any, duration: number) {
                // Validate that duration matches the time difference
                const start = this.timeSlot.startTime.split(':').map(Number);
                const end = this.timeSlot.endTime.split(':').map(Number);
                const startMinutes = start[0] * 60 + start[1];
                const endMinutes = end[0] * 60 + end[1];
                const calculatedDuration = endMinutes - startMinutes;
                return duration === calculatedDuration;
            },
            message: 'Duration must match the time slot difference'
        }
    })
    duration: number;

    @ApiProperty({
        example: 'available',
        description: 'Current status of the slot',
        enum: ['available', 'booked', 'blocked', 'cancelled', 'completed']
    })
    @Prop({
        required: true,
        enum: ['available', 'booked', 'blocked', 'cancelled', 'completed'],
        default: 'available',
        index: true
    })
    status: string;

    @ApiProperty({
        type: Object,
        example: {
            basePrice: 1200,
            currency: 'INR',
            discountPercentage: 10,
            discountedPrice: 1080,
            peakHourMultiplier: 1.5,
            weekendMultiplier: 1.2
        },
        description: 'Pricing details for the slot'
    })
    @Prop({
        required: true,
        type: {
            basePrice: {
                type: Number,
                required: true,
                min: 0
            },
            currency: {
                type: String,
                required: true,
                default: 'INR',
                enum: ['INR', 'USD', 'EUR']
            },
            discountPercentage: {
                type: Number,
                min: 0,
                max: 100,
                default: 0
            },
            discountedPrice: {
                type: Number,
                min: 0
            },
            peakHourMultiplier: {
                type: Number,
                min: 1,
                max: 3,
                default: 1
            },
            weekendMultiplier: {
                type: Number,
                min: 1,
                max: 2,
                default: 1
            }
        }
    })
    pricing: PricingDetails;

    @ApiProperty({
        type: Object,
        required: false,
        example: {
            playerId: '507f1f77bcf86cd799439012',
            playerName: 'John Doe',
            playerPhone: '+919876543210',
            bookingId: 'BK123456',
            bookedAt: '2024-09-23T10:30:00Z',
            advancePaid: 600,
            totalAmount: 1200,
            paymentMethod: 'upi',
            paymentStatus: 'paid',
            specialRequests: 'Need extra lighting'
        },
        description: 'Booking details if slot is booked'
    })
    @Prop({
        type: {
            playerId: {
                type: Types.ObjectId,
                ref: 'Player'
            },
            playerName: {
                type: String,
                trim: true
            },
            playerPhone: {
                type: String,
                match: /^\+91[6-9]\d{9}$/
            },
            bookingId: {
                type: String,
                unique: true,
                sparse: true // Only enforce uniqueness if value exists
            },
            bookedAt: {
                type: Date
            },
            advancePaid: {
                type: Number,
                min: 0
            },
            totalAmount: {
                type: Number,
                min: 0
            },
            paymentMethod: {
                type: String,
                enum: ['card', 'upi', 'cash', 'wallet', 'netbanking']
            },
            paymentStatus: {
                type: String,
                enum: ['pending', 'paid', 'partially-paid', 'refunded'],
                default: 'pending'
            },
            specialRequests: {
                type: String,
                maxlength: 500
            }
        },
        required: false
    })
    bookingDetails?: BookingDetails;

    @ApiProperty({ example: '507f1f77bcf86cd799439013', description: 'Manager who created this slot' })
    @Prop({
        required: true,
        type: Types.ObjectId,
        ref: 'Manager',
        index: true
    })
    createdBy: Types.ObjectId;

    @ApiProperty({ example: 'football', description: 'Type of sport for this slot' })
    @Prop({
        required: true,
        enum: ['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'],
        index: true
    })
    sportType: string;

    @ApiProperty({ example: '11v11', description: 'Game format for this slot' })
    @Prop({
        required: true,
        type: String,
        trim: true
    })
    gameFormat: string;

    @ApiProperty({ example: 22, description: 'Maximum number of players allowed' })
    @Prop({
        required: true,
        type: Number,
        min: 2,
        max: 50
    })
    maxPlayers: number;

    @ApiProperty({ example: 10, description: 'Minimum number of players required' })
    @Prop({
        required: true,
        type: Number,
        min: 2,
        validate: {
            validator: function (this: any, minPlayers: number) {
                return minPlayers <= this.maxPlayers;
            },
            message: 'Minimum players cannot exceed maximum players'
        }
    })
    minPlayers: number;

    @ApiProperty({ example: 18, description: 'Current number of registered players' })
    @Prop({
        type: Number,
        default: 0,
        min: 0
    })
    currentPlayers: number;

    @ApiProperty({ example: false, description: 'Whether this is a recurring slot' })
    @Prop({
        type: Boolean,
        default: false
    })
    isRecurring: boolean;

    @ApiProperty({ example: ['monday', 'wednesday', 'friday'], description: 'Recurring days if applicable' })
    @Prop({
        type: [String],
        enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    })
    recurringDays?: string[];

    @ApiProperty({ example: '2024-12-31', description: 'End date for recurring slots' })
    @Prop({
        type: Date
    })
    recurringEndDate?: Date;

    @ApiProperty({ example: true, description: 'Whether advance booking is required' })
    @Prop({
        type: Boolean,
        default: true
    })
    advanceBookingRequired: boolean;

    @ApiProperty({ example: 24, description: 'Minimum hours before slot time for booking' })
    @Prop({
        type: Number,
        default: 2,
        min: 0,
        max: 168 // Max 1 week
    })
    minAdvanceHours: number;

    @ApiProperty({ example: 72, description: 'Maximum hours before slot time for booking' })
    @Prop({
        type: Number,
        default: 720, // 30 days
        min: 1,
        max: 8760 // Max 1 year
    })
    maxAdvanceHours: number;

    @ApiProperty({ example: 'Extra lighting provided for evening matches', description: 'Additional notes about the slot' })
    @Prop({
        type: String,
        maxlength: 1000,
        trim: true
    })
    notes?: string;

    @ApiProperty({ example: true, description: 'Whether the slot is active' })
    @Prop({
        type: Boolean,
        default: true
    })
    isActive: boolean;

    @ApiProperty({ example: '2024-09-23T15:30:00Z', description: 'When the slot was last updated' })
    @Prop({
        type: Date
    })
    lastModified?: Date;

    @ApiProperty({ example: '507f1f77bcf86cd799439014', description: 'Manager who last modified the slot' })
    @Prop({
        type: Types.ObjectId,
        ref: 'Manager'
    })
    lastModifiedBy?: Types.ObjectId;

    // Virtual fields
    isBookable?: boolean;
    timeUntilSlot?: number; // Minutes until slot starts
    finalPrice?: number;
}

// Add methods to the schema
export interface SlotDocument extends Slot, Document {
    canBeBooked(): boolean;
    calculateFinalPrice(): number;
    getTimeUntilSlot(): number;
    isInPeakHours(): boolean;
    isWeekend(): boolean;
    bookSlot(playerId: string, playerDetails: Partial<BookingDetails>): void;
    cancelBooking(): void;
    isBookingCancellable(): boolean;
}

export const SlotSchema = SchemaFactory.createForClass(Slot);

// Add indexes for better performance
SlotSchema.index({ venue: 1, date: 1, 'timeSlot.startTime': 1 }); // Venue + date + time queries
SlotSchema.index({ status: 1, date: 1 }); // Status and date filtering
SlotSchema.index({ sportType: 1, status: 1 }); // Sport type filtering
SlotSchema.index({ createdBy: 1, date: 1 }); // Manager's slots
SlotSchema.index({ 'bookingDetails.playerId': 1 }); // Player's bookings
SlotSchema.index({ date: 1, status: 1, isActive: 1 }); // Active slots by date

// Add compound unique index to prevent double booking of same time slot for same venue
SlotSchema.index(
    { venue: 1, date: 1, 'timeSlot.startTime': 1, 'timeSlot.endTime': 1 },
    { unique: true }
);

// Add virtuals
SlotSchema.virtual('isBookable').get(function (this: SlotDocument) {
    return this.canBeBooked();
});

SlotSchema.virtual('timeUntilSlot').get(function (this: SlotDocument) {
    return this.getTimeUntilSlot();
});

SlotSchema.virtual('finalPrice').get(function (this: SlotDocument) {
    return this.calculateFinalPrice();
});

// Add instance methods
SlotSchema.methods.canBeBooked = function (): boolean {
    if (this.status !== 'available' || !this.isActive) {
        return false;
    }

    const now = new Date();
    const slotDateTime = new Date(this.date);
    const [hours, minutes] = this.timeSlot.startTime.split(':').map(Number);
    slotDateTime.setHours(hours, minutes, 0, 0);

    const hoursUntilSlot = (slotDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    return hoursUntilSlot >= this.minAdvanceHours && hoursUntilSlot <= this.maxAdvanceHours;
};

SlotSchema.methods.calculateFinalPrice = function (): number {
    let price = this.pricing.basePrice;

    // Apply discount
    if (this.pricing.discountPercentage > 0) {
        price = price * (1 - this.pricing.discountPercentage / 100);
    }

    // Apply peak hour multiplier
    if (this.isInPeakHours()) {
        price = price * (this.pricing.peakHourMultiplier || 1);
    }

    // Apply weekend multiplier
    if (this.isWeekend()) {
        price = price * (this.pricing.weekendMultiplier || 1);
    }

    return Math.round(price);
};

SlotSchema.methods.getTimeUntilSlot = function (): number {
    const now = new Date();
    const slotDateTime = new Date(this.date);
    const [hours, minutes] = this.timeSlot.startTime.split(':').map(Number);
    slotDateTime.setHours(hours, minutes, 0, 0);

    return Math.round((slotDateTime.getTime() - now.getTime()) / (1000 * 60));
};

SlotSchema.methods.isInPeakHours = function (): boolean {
    const [hours] = this.timeSlot.startTime.split(':').map(Number);
    // Peak hours: 6-9 AM and 6-9 PM
    return (hours >= 6 && hours < 9) || (hours >= 18 && hours < 21);
};

SlotSchema.methods.isWeekend = function (): boolean {
    const day = this.date.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
};

SlotSchema.methods.bookSlot = function (playerId: string, playerDetails: Partial<BookingDetails>): void {
    this.status = 'booked';
    this.bookingDetails = {
        playerId: new Types.ObjectId(playerId),
        ...playerDetails,
        bookedAt: new Date(),
        totalAmount: this.calculateFinalPrice(),
        bookingId: `BK${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`
    };
    this.currentPlayers = playerDetails.playerName ? 1 : 0;
};

SlotSchema.methods.cancelBooking = function (): void {
    this.status = 'available';
    this.bookingDetails = undefined;
    this.currentPlayers = 0;
};

SlotSchema.methods.isBookingCancellable = function (): boolean {
    if (this.status !== 'booked' || !this.bookingDetails) {
        return false;
    }

    const now = new Date();
    const slotDateTime = new Date(this.date);
    const [hours, minutes] = this.timeSlot.startTime.split(':').map(Number);
    slotDateTime.setHours(hours, minutes, 0, 0);

    const hoursUntilSlot = (slotDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    // Can cancel if more than 6 hours before slot (configurable based on venue policy)
    return hoursUntilSlot > 6;
};

// Pre-save middleware to calculate discounted price
SlotSchema.pre('save', function (next) {
    if (this.pricing?.discountPercentage && this.pricing.discountPercentage > 0) {
        this.pricing.discountedPrice = Math.round(
            this.pricing.basePrice * (1 - this.pricing.discountPercentage / 100)
        );
    }

    this.lastModified = new Date();
    next();
});

// Ensure virtual fields are serialized
SlotSchema.set('toJSON', { virtuals: true });
SlotSchema.set('toObject', { virtuals: true });