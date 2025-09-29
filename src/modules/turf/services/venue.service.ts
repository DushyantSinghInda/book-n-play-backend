import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Venue, VenueDocument } from '../schemas/venue.schema';
import { Manager, ManagerDocument } from '../../user/schemas/manager.schema';
import { CreateVenueDto, UpdateVenueDto, VenueQueryDto, RateVenueDto } from '../dto/venue.dto';

@Injectable()
export class VenueService {
    constructor(
        @InjectModel(Venue.name) private venueModel: Model<VenueDocument>,
        @InjectModel(Manager.name) private managerModel: Model<ManagerDocument>,
    ) { }

    // Create a new venue
    async create(createVenueDto: CreateVenueDto, managerId: string): Promise<VenueDocument> {
        // Check if manager exists and is verified
        const manager = await this.managerModel.findById(managerId);
        if (!manager) {
            throw new NotFoundException('Manager not found');
        }

        if (!manager.isFullyVerified()) {
            throw new ForbiddenException('Manager must be fully verified to create venues');
        }

        if (!manager.canCreateVenue()) {
            throw new ForbiddenException('Venue creation limit reached for your subscription plan');
        }

        // Create venue with manager
        const venue = new this.venueModel({
            ...createVenueDto,
            managers: [new Types.ObjectId(managerId)],
        });

        const savedVenue = await venue.save();

        // Update manager's venue list
        manager.addVenue((savedVenue._id as Types.ObjectId).toString());
        await manager.save();

        return savedVenue.populate('managers', 'firstName lastName email mobileNumber averageRating');
    }

    // Get all venues with filtering
    async findAll(query: VenueQueryDto): Promise<{
        venues: VenueDocument[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }> {
        const {
            sportType,
            city,
            state,
            latitude,
            longitude,
            radius,
            minRating,
            search,
            limit = 10,
            page = 1,
            sortBy = 'averageRating',
            sortOrder = 'desc'
        } = query;

        // Build filter criteria
        const filter: any = { status: 'active' };

        if (sportType) {
            filter.sportType = sportType;
        }

        if (city) {
            filter['address.city'] = new RegExp(city, 'i');
        }

        if (state) {
            filter['address.state'] = new RegExp(state, 'i');
        }

        if (minRating) {
            filter.averageRating = { $gte: minRating };
        }

        if (search) {
            filter.$or = [
                { name: new RegExp(search, 'i') },
                { description: new RegExp(search, 'i') },
                { 'address.area': new RegExp(search, 'i') }
            ];
        }

        // Handle geospatial search
        if (latitude && longitude) {
            if (radius) {
                filter.coordinates = {
                    $near: {
                        $geometry: {
                            type: 'Point',
                            coordinates: [longitude, latitude]
                        },
                        $maxDistance: radius * 1000 // Convert km to meters
                    }
                };
            }
        }

        // Build sort criteria
        const sortCriteria: any = {};
        if (sortBy === 'distance' && latitude && longitude) {
            // Distance sorting handled by $near
        } else {
            sortCriteria[sortBy] = sortOrder === 'desc' ? -1 : 1;
        }

        const skip = (page - 1) * limit;

        const [venues, total] = await Promise.all([
            this.venueModel
                .find(filter)
                .sort(sortCriteria)
                .skip(skip)
                .limit(limit)
                .populate('managers', 'firstName lastName averageRating')
                .lean(),
            this.venueModel.countDocuments(filter)
        ]);

        // Calculate distance if coordinates provided
        if (latitude && longitude) {
            venues.forEach((venue: any) => {
                if (venue.coordinates) {
                    venue.distance = this.calculateDistance(
                        latitude,
                        longitude,
                        venue.coordinates.latitude,
                        venue.coordinates.longitude
                    );
                }
            });

            // Sort by distance if required
            if (sortBy === 'distance') {
                venues.sort((a: any, b: any) => {
                    const aDistance = a.distance || Infinity;
                    const bDistance = b.distance || Infinity;
                    return sortOrder === 'asc' ? aDistance - bDistance : bDistance - aDistance;
                });
            }
        }

        return {
            venues: venues as VenueDocument[],
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }

    // Get venue by ID
    async findOne(id: string): Promise<VenueDocument> {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid venue ID');
        }

        const venue = await this.venueModel
            .findById(id)
            .populate('managers', 'firstName lastName email mobileNumber averageRating totalRatings')
            .populate('totalSlots')
            .populate('activeSlotsToday');

        if (!venue) {
            throw new NotFoundException('Venue not found');
        }

        return venue;
    }

    // Update venue
    async update(id: string, updateVenueDto: UpdateVenueDto, managerId: string): Promise<VenueDocument> {
        const venue = await this.findOne(id);

        // Check if manager has permission to update this venue
        if (!venue.hasManager(managerId)) {
            throw new ForbiddenException('You do not have permission to update this venue');
        }

        Object.assign(venue, updateVenueDto);
        // Note: lastModified will be handled by pre-save middleware

        return venue.save();
    }

    // Delete venue
    async remove(id: string, managerId: string): Promise<{ message: string }> {
        const venue = await this.findOne(id);

        // Check if manager has permission to delete this venue
        if (!venue.hasManager(managerId)) {
            throw new ForbiddenException('You do not have permission to delete this venue');
        }

        // Check if venue has active bookings
        const hasActiveBookings = await this.hasActiveBookings(id);
        if (hasActiveBookings) {
            throw new BadRequestException('Cannot delete venue with active bookings');
        }

        // Remove venue from all managers
        for (const managerId of venue.managers) {
            const manager = await this.managerModel.findById(managerId);
            if (manager) {
                manager.removeVenue(id);
                await manager.save();
            }
        }

        await this.venueModel.findByIdAndDelete(id);
        return { message: 'Venue deleted successfully' };
    }

    // Get venues by manager
    async findByManager(managerId: string): Promise<VenueDocument[]> {
        if (!Types.ObjectId.isValid(managerId)) {
            throw new BadRequestException('Invalid manager ID');
        }

        return this.venueModel
            .find({ managers: managerId })
            .populate('totalSlots')
            .populate('activeSlotsToday')
            .sort({ createdAt: -1 });
    }

    // Rate a venue
    async rateVenue(id: string, rateVenueDto: RateVenueDto, playerId: string): Promise<VenueDocument> {
        const venue = await this.findOne(id);

        // Check if player has booked this venue before
        const hasBooking = await this.hasPlayerBooking(id, playerId);
        if (!hasBooking) {
            throw new ForbiddenException('You can only rate venues you have booked');
        }

        venue.updateRating(rateVenueDto.rating);
        return venue.save();
    }

    // Search venues near location
    async findNearby(latitude: number, longitude: number, radius: number = 10): Promise<VenueDocument[]> {
        return this.venueModel.find({
            status: 'active',
            coordinates: {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [longitude, latitude]
                    },
                    $maxDistance: radius * 1000
                }
            }
        }).populate('managers', 'firstName lastName averageRating');
    }

    // Get venue statistics
    async getVenueStats(id: string, managerId: string): Promise<any> {
        const venue = await this.findOne(id);

        if (!venue.hasManager(managerId)) {
            throw new ForbiddenException('You do not have permission to view this venue statistics');
        }

        // Use connection to get Slot model to avoid circular dependency
        const slotModel = this.venueModel.db.model('Slot');

        const stats = await slotModel.aggregate([
            { $match: { venue: new Types.ObjectId(id) } },
            {
                $group: {
                    _id: null,
                    totalSlots: { $sum: 1 },
                    bookedSlots: {
                        $sum: { $cond: [{ $eq: ['$status', 'booked'] }, 1, 0] }
                    },
                    completedSlots: {
                        $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                    },
                    totalRevenue: {
                        $sum: {
                            $cond: [
                                { $eq: ['$status', 'completed'] },
                                '$bookingDetails.totalAmount',
                                0
                            ]
                        }
                    },
                    averagePrice: { $avg: '$pricing.basePrice' }
                }
            }
        ]);

        return {
            venue: {
                id: venue._id,
                name: venue.name,
                averageRating: venue.averageRating,
                totalRatings: venue.totalRatings,
                totalBookings: venue.totalBookings
            },
            slots: stats[0] || {
                totalSlots: 0,
                bookedSlots: 0,
                completedSlots: 0,
                totalRevenue: 0,
                averagePrice: 0
            }
        };
    }

    // Update venue status
    async updateStatus(id: string, status: string, managerId: string): Promise<VenueDocument> {
        const venue = await this.findOne(id);

        if (!venue.hasManager(managerId)) {
            throw new ForbiddenException('You do not have permission to update this venue status');
        }

        venue.status = status;
        return venue.save();
    }

    // Admin verify venue
    async verifyVenue(id: string, adminId: string): Promise<VenueDocument> {
        const venue = await this.findOne(id);

        venue.isVerified = true;
        venue.verifiedAt = new Date();
        venue.verifiedBy = new Types.ObjectId(adminId);

        return venue.save();
    }

    // Helper method to calculate distance between two points
    private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
        const R = 6371; // Earth's radius in kilometers
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round((R * c) * 100) / 100;
    }

    // Helper method to check if venue has active bookings
    private async hasActiveBookings(venueId: string): Promise<boolean> {
        try {
            const slotModel = this.venueModel.db.model('Slot');

            const activeBooking = await slotModel.findOne({
                venue: venueId,
                status: { $in: ['booked', 'available'] },
                date: { $gte: new Date() }
            });

            return !!activeBooking;
        } catch (error) {
            return false;
        }
    }

    // Helper method to check if player has booking for venue
    private async hasPlayerBooking(venueId: string, playerId: string): Promise<boolean> {
        try {
            const slotModel = this.venueModel.db.model('Slot');

            const booking = await slotModel.findOne({
                venue: venueId,
                'bookingDetails.playerId': playerId,
                status: 'completed'
            });

            return !!booking;
        } catch (error) {
            return false;
        }
    }
}