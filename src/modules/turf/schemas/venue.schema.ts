import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export interface Address {
    street: string;
    area: string;
    city: string;
    state: string;
    pincode: string;
    landmark?: string;
}

export interface Coordinates {
    latitude: number;
    longitude: number;
}

export interface ContactDetails {
    phone: string;
    alternatePhone?: string;
    email?: string;
    whatsapp?: string;
}

export interface VenueRules {
    smokingAllowed: boolean;
    alcoholAllowed: boolean;
    petsAllowed: boolean;
    dressCodes: string[];
    ageRestrictions?: {
        minAge?: number;
        maxAge?: number;
    };
    equipmentProvided: string[];
    customRules: string[];
}

export interface VenuePolicies {
    cancellationPolicy: {
        freeUntilHours: number; // Hours before slot time
        partialRefundUntilHours: number;
        refundPercentage: {
            free: number;
            partial: number;
        };
    };
    reschedulePolicy: {
        allowedTimes: number;
        freeUntilHours: number;
    };
    paymentPolicy: {
        advanceRequired: boolean;
        advancePercentage: number;
        acceptedMethods: string[];
    };
    groupSizePolicy: {
        minPlayers: number;
        maxPlayers: number;
        additionalChargePerExtraPlayer?: number;
    };
}

export interface VenueAmenities {
    parkingAvailable: boolean;
    parkingCapacity?: number;
    changeRooms: boolean;
    washrooms: boolean;
    waterFacility: boolean;
    firstAid: boolean;
    cafeteria: boolean;
    lockers: boolean;
    shower: boolean;
    lighting: boolean;
    cctv: boolean;
    security: boolean;
}

@Schema({ timestamps: true })
export class Venue {
    @ApiProperty({ example: 'Elite Sports Arena', description: 'Name of the venue' })
    @Prop({
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100
    })
    name: string;

    @ApiProperty({ example: 'Premium football and cricket facility in the heart of the city', description: 'Description of the venue' })
    @Prop({
        required: true,
        trim: true,
        minlength: 10,
        maxlength: 500
    })
    description: string;

    @ApiProperty({
        type: Object,
        example: {
            street: '123 Sports Complex Road',
            area: 'Sector 45',
            city: 'Gurgaon',
            state: 'Haryana',
            pincode: '122003',
            landmark: 'Near Metro Station'
        },
        description: 'Complete address of the venue'
    })
    @Prop({
        required: true,
        type: {
            street: { type: String, required: true, trim: true },
            area: { type: String, required: true, trim: true },
            city: { type: String, required: true, trim: true },
            state: { type: String, required: true, trim: true },
            pincode: {
                type: String,
                required: true,
                match: /^[0-9]{6}$/ // Indian pincode validation
            },
            landmark: { type: String, trim: true }
        }
    })
    address: Address;

    @ApiProperty({
        type: Object,
        example: { latitude: 28.4595, longitude: 77.0266 },
        description: 'GPS coordinates of the venue'
    })
    @Prop({
        required: true,
        type: {
            latitude: {
                type: Number,
                required: true,
                min: -90,
                max: 90
            },
            longitude: {
                type: Number,
                required: true,
                min: -180,
                max: 180
            }
        }
    })
    coordinates: Coordinates;

    @ApiProperty({
        type: Object,
        example: {
            phone: '+919876543210',
            alternatePhone: '+911234567890',
            email: 'elite@sportsarena.com',
            whatsapp: '+919876543210'
        },
        description: 'Contact details of the venue'
    })
    @Prop({
        required: true,
        type: {
            phone: {
                type: String,
                required: true,
                match: /^\+91[6-9]\d{9}$/ // Indian mobile number validation
            },
            alternatePhone: {
                type: String,
                match: /^\+91[6-9]\d{9}$/
            },
            email: {
                type: String,
                match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            },
            whatsapp: {
                type: String,
                match: /^\+91[6-9]\d{9}$/
            }
        }
    })
    contactDetails: ContactDetails;

    @ApiProperty({
        type: Object,
        example: {
            smokingAllowed: false,
            alcoholAllowed: false,
            petsAllowed: false,
            dressCodes: ['sports wear', 'non-marking shoes'],
            ageRestrictions: { minAge: 12 },
            equipmentProvided: ['football', 'goalposts', 'corner flags'],
            customRules: ['No spitting on ground', 'Respect other players']
        },
        description: 'Rules and guidelines for the venue'
    })
    @Prop({
        required: true,
        type: {
            smokingAllowed: { type: Boolean, default: false },
            alcoholAllowed: { type: Boolean, default: false },
            petsAllowed: { type: Boolean, default: false },
            dressCodes: [{ type: String }],
            ageRestrictions: {
                minAge: { type: Number, min: 0, max: 100 },
                maxAge: { type: Number, min: 0, max: 100 }
            },
            equipmentProvided: [{ type: String }],
            customRules: [{ type: String, maxlength: 200 }]
        }
    })
    rules: VenueRules;

    @ApiProperty({
        type: Object,
        example: {
            cancellationPolicy: {
                freeUntilHours: 24,
                partialRefundUntilHours: 6,
                refundPercentage: { free: 100, partial: 50 }
            },
            reschedulePolicy: {
                allowedTimes: 2,
                freeUntilHours: 12
            },
            paymentPolicy: {
                advanceRequired: true,
                advancePercentage: 50,
                acceptedMethods: ['card', 'upi', 'cash']
            },
            groupSizePolicy: {
                minPlayers: 10,
                maxPlayers: 22,
                additionalChargePerExtraPlayer: 50
            }
        },
        description: 'Policies for cancellation, rescheduling, and payments'
    })
    @Prop({
        required: true,
        type: {
            cancellationPolicy: {
                freeUntilHours: { type: Number, required: true, min: 0 },
                partialRefundUntilHours: { type: Number, required: true, min: 0 },
                refundPercentage: {
                    free: { type: Number, required: true, min: 0, max: 100 },
                    partial: { type: Number, required: true, min: 0, max: 100 }
                }
            },
            reschedulePolicy: {
                allowedTimes: { type: Number, required: true, min: 0 },
                freeUntilHours: { type: Number, required: true, min: 0 }
            },
            paymentPolicy: {
                advanceRequired: { type: Boolean, required: true },
                advancePercentage: { type: Number, required: true, min: 0, max: 100 },
                acceptedMethods: [{
                    type: String,
                    enum: ['card', 'upi', 'cash', 'wallet', 'netbanking']
                }]
            },
            groupSizePolicy: {
                minPlayers: { type: Number, required: true, min: 1 },
                maxPlayers: { type: Number, required: true, min: 1 },
                additionalChargePerExtraPlayer: { type: Number, min: 0 }
            }
        }
    })
    policies: VenuePolicies;

    @ApiProperty({
        type: Object,
        example: {
            parkingAvailable: true,
            parkingCapacity: 50,
            changeRooms: true,
            washrooms: true,
            waterFacility: true,
            firstAid: true,
            cafeteria: false,
            lockers: true,
            shower: true,
            lighting: true,
            cctv: true,
            security: true
        },
        description: 'Available amenities at the venue'
    })
    @Prop({
        required: true,
        type: {
            parkingAvailable: { type: Boolean, default: false },
            parkingCapacity: { type: Number, min: 0 },
            changeRooms: { type: Boolean, default: false },
            washrooms: { type: Boolean, default: false },
            waterFacility: { type: Boolean, default: false },
            firstAid: { type: Boolean, default: false },
            cafeteria: { type: Boolean, default: false },
            lockers: { type: Boolean, default: false },
            shower: { type: Boolean, default: false },
            lighting: { type: Boolean, default: false },
            cctv: { type: Boolean, default: false },
            security: { type: Boolean, default: false }
        }
    })
    amenities: VenueAmenities;

    @ApiProperty({ example: 'football', description: 'Type of sport/activity', enum: ['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'] })
    @Prop({
        required: true,
        enum: ['football', 'cricket', 'badminton', 'tennis', 'basketball', 'volleyball', 'hockey', 'multi-sport'],
        index: true
    })
    sportType: string;

    @ApiProperty({ example: ['5v5', '7v7', '11v11'], description: 'Supported game formats' })
    @Prop({
        required: true,
        type: [String],
        validate: {
            validator: function (v: string[]) {
                return v && v.length > 0;
            },
            message: 'At least one game format is required'
        }
    })
    gameFormats: string[];

    @ApiProperty({ example: ['507f1f77bcf86cd799439011'], description: 'Manager IDs who own this venue' })
    @Prop({
        required: true,
        type: [{ type: Types.ObjectId, ref: 'Manager' }],
        validate: {
            validator: function (v: Types.ObjectId[]) {
                return v && v.length > 0;
            },
            message: 'At least one manager is required'
        }
    })
    managers: Types.ObjectId[];

    @ApiProperty({ example: 'active', description: 'Current status of the venue', enum: ['active', 'inactive', 'under-maintenance', 'permanently-closed'] })
    @Prop({
        required: true,
        enum: ['active', 'inactive', 'under-maintenance', 'permanently-closed'],
        default: 'active',
        index: true
    })
    status: string;

    @ApiProperty({ example: 4.5, description: 'Average rating of the venue' })
    @Prop({
        default: 0,
        min: 0,
        max: 5,
        set: function (val: number) {
            return Math.round(val * 10) / 10; // Round to 1 decimal place
        }
    })
    averageRating: number;

    @ApiProperty({ example: 150, description: 'Total number of ratings' })
    @Prop({ default: 0, min: 0 })
    totalRatings: number;

    @ApiProperty({ example: 500, description: 'Total number of bookings' })
    @Prop({ default: 0, min: 0 })
    totalBookings: number;

    @ApiProperty({ example: ['https://venue.com/image1.jpg'], description: 'Venue images' })
    @Prop({
        type: [String],
        validate: {
            validator: function (v: string[]) {
                return v.every(url => /^https?:\/\/.+\.(jpg|jpeg|png|webp)$/i.test(url));
            },
            message: 'All images must be valid URLs ending with image extensions'
        }
    })
    images: string[];

    @ApiProperty({ example: true, description: 'Whether venue is verified by admin' })
    @Prop({ default: false })
    isVerified: boolean;

    @ApiProperty({ example: '2024-01-15T09:00:00Z', description: 'When venue was verified' })
    @Prop()
    verifiedAt?: Date;

    @ApiProperty({ example: '507f1f77bcf86cd799439012', description: 'Admin who verified the venue' })
    @Prop({ type: Types.ObjectId, ref: 'User' })
    verifiedBy?: Types.ObjectId;

    // Virtual for total slots
    totalSlots?: number;

    // Virtual for active slots today
    activeSlotsToday?: number;
}

// Add methods to the schema
export interface VenueDocument extends Venue, Document {
    updateRating(newRating: number): void;
    isActive(): boolean;
    hasManager(managerId: string): boolean;
    getFullAddress(): string;
    calculateDistance(lat: number, lng: number): number;
}

export const VenueSchema = SchemaFactory.createForClass(Venue);

// Add indexes for better performance
VenueSchema.index({ 'coordinates.latitude': 1, 'coordinates.longitude': 1 }); // Geospatial queries
VenueSchema.index({ sportType: 1, status: 1 }); // Sport type and status filtering
VenueSchema.index({ 'address.city': 1, 'address.state': 1 }); // Location-based searches
VenueSchema.index({ averageRating: -1 }); // Rating-based sorting
VenueSchema.index({ managers: 1 }); // Manager queries

// Add virtuals
VenueSchema.virtual('totalSlots', {
    ref: 'Slot',
    localField: '_id',
    foreignField: 'venue',
    count: true
});

VenueSchema.virtual('activeSlotsToday', {
    ref: 'Slot',
    localField: '_id',
    foreignField: 'venue',
    match: {
        status: 'available',
        date: {
            $gte: new Date(new Date().setHours(0, 0, 0, 0)),
            $lt: new Date(new Date().setHours(23, 59, 59, 999))
        }
    },
    count: true
});

// Add instance methods
VenueSchema.methods.updateRating = function (newRating: number) {
    const totalScore = this.averageRating * this.totalRatings;
    this.totalRatings += 1;
    this.averageRating = (totalScore + newRating) / this.totalRatings;
};

VenueSchema.methods.isActive = function (): boolean {
    return this.status === 'active';
};

VenueSchema.methods.hasManager = function (managerId: string): boolean {
    return this.managers.some(id => id.toString() === managerId);
};

VenueSchema.methods.getFullAddress = function (): string {
    const addr = this.address;
    return `${addr.street}, ${addr.area}, ${addr.city}, ${addr.state} - ${addr.pincode}`;
};

VenueSchema.methods.calculateDistance = function (lat: number, lng: number): number {
    // Haversine formula to calculate distance in kilometers
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat - this.coordinates.latitude) * Math.PI / 180;
    const dLng = (lng - this.coordinates.longitude) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(this.coordinates.latitude * Math.PI / 180) * Math.cos(lat * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round((R * c) * 100) / 100; // Round to 2 decimal places
};

// Ensure virtual fields are serialized
VenueSchema.set('toJSON', { virtuals: true });
VenueSchema.set('toObject', { virtuals: true });