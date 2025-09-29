import { Injectable, NotFoundException, BadRequestException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Slot, SlotDocument } from '../schemas/slot.schema';
import { Venue, VenueDocument } from '../schemas/venue.schema';
import { Manager, ManagerDocument } from '../../user/schemas/manager.schema';
import { Player, PlayerDocument } from '../../user/schemas/player.schema';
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

@Injectable()
export class SlotService {
    constructor(
        @InjectModel(Slot.name) private slotModel: Model<SlotDocument>,
        @InjectModel(Venue.name) private venueModel: Model<VenueDocument>,
        @InjectModel(Manager.name) private managerModel: Model<ManagerDocument>,
        @InjectModel(Player.name) private playerModel: Model<PlayerDocument>,
    ) { }

    // Create a new slot
    async create(createSlotDto: CreateSlotDto, managerId: string): Promise<SlotDocument> {
        // Verify manager has access to the venue
        const venue = await this.venueModel.findById(createSlotDto.venue);
        if (!venue) {
            throw new NotFoundException('Venue not found');
        }

        if (!venue.hasManager(managerId)) {
            throw new ForbiddenException('You do not have permission to create slots for this venue');
        }

        // Validate slot doesn't overlap with existing slots
        await this.validateSlotTime(createSlotDto.venue, createSlotDto.date, createSlotDto.timeSlot);

        // Calculate duration
        const duration = this.calculateDuration(createSlotDto.timeSlot.startTime, createSlotDto.timeSlot.endTime);

        const slot = new this.slotModel({
            ...createSlotDto,
            duration,
            createdBy: new Types.ObjectId(managerId),
            venue: new Types.ObjectId(createSlotDto.venue),
        });

        const savedSlot = await slot.save();

        // Update manager stats
        const manager = await this.managerModel.findById(managerId);
        if (manager) {
            manager.totalSlotsCreated += 1;
            manager.activeSlots += 1;
            await manager.save();
        }

        return savedSlot.populate(['venue', 'createdBy']);
    }

    // Create multiple slots
    async createBulk(createBulkSlotsDto: CreateBulkSlotsDto, managerId: string): Promise<SlotDocument[]> {
        const { venue, dates, timeSlots, ...slotData } = createBulkSlotsDto;

        // Verify manager has access to the venue
        const venueDoc = await this.venueModel.findById(venue);
        if (!venueDoc) {
            throw new NotFoundException('Venue not found');
        }

        if (!venueDoc.hasManager(managerId)) {
            throw new ForbiddenException('You do not have permission to create slots for this venue');
        }

        const slotsToCreate: any[] = [];

        // Generate all slot combinations
        for (const date of dates) {
            for (const timeSlot of timeSlots) {
                // Check if slot already exists
                const existingSlot = await this.slotModel.findOne({
                    venue: new Types.ObjectId(venue),
                    date: new Date(date),
                    'timeSlot.startTime': timeSlot.startTime,
                    'timeSlot.endTime': timeSlot.endTime,
                });

                if (!existingSlot) {
                    const duration = this.calculateDuration(timeSlot.startTime, timeSlot.endTime);
                    slotsToCreate.push({
                        ...slotData,
                        venue: new Types.ObjectId(venue),
                        date: new Date(date),
                        timeSlot,
                        duration,
                        createdBy: new Types.ObjectId(managerId),
                    });
                }
            }
        }

        const createdSlots = await this.slotModel.insertMany(slotsToCreate);

        // Update manager stats
        const manager = await this.managerModel.findById(managerId);
        if (manager) {
            manager.totalSlotsCreated += createdSlots.length;
            manager.activeSlots += createdSlots.length;
            await manager.save();
        }

        // Return the created slots with proper type
        return createdSlots.map(slot => slot as SlotDocument);
    }

    // Get all slots with filtering
    async findAll(query: SlotQueryDto): Promise<{
        slots: SlotDocument[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }> {
        const {
            venue,
            date,
            startDate,
            endDate,
            status,
            sportType,
            startTime,
            endTime,
            minPrice,
            maxPrice,
            createdBy,
            isActive,
            onlyBookable,
            limit = 10,
            page = 1,
            sortBy = 'date',
            sortOrder = 'asc'
        } = query;

        // Build filter criteria
        const filter: any = {};

        if (venue) filter.venue = new Types.ObjectId(venue);
        if (status) filter.status = status;
        if (sportType) filter.sportType = sportType;
        if (createdBy) filter.createdBy = new Types.ObjectId(createdBy);
        if (isActive !== undefined) filter.isActive = isActive;

        // Date filtering
        if (date) {
            const targetDate = new Date(date);
            filter.date = {
                $gte: new Date(targetDate.setHours(0, 0, 0, 0)),
                $lt: new Date(targetDate.setHours(23, 59, 59, 999))
            };
        } else if (startDate || endDate) {
            filter.date = {};
            if (startDate) filter.date.$gte = new Date(startDate);
            if (endDate) filter.date.$lte = new Date(endDate);
        }

        // Time filtering
        if (startTime) filter['timeSlot.startTime'] = { $gte: startTime };
        if (endTime) filter['timeSlot.endTime'] = { $lte: endTime };

        // Price filtering
        if (minPrice || maxPrice) {
            filter['pricing.basePrice'] = {};
            if (minPrice) filter['pricing.basePrice'].$gte = minPrice;
            if (maxPrice) filter['pricing.basePrice'].$lte = maxPrice;
        }

        // Only bookable slots
        if (onlyBookable) {
            filter.status = 'available';
            filter.isActive = true;
            filter.date = { ...filter.date, $gte: new Date() };
        }

        // Build sort criteria
        const sortCriteria: any = {};
        if (sortBy === 'price') {
            sortCriteria['pricing.basePrice'] = sortOrder === 'desc' ? -1 : 1;
        } else if (sortBy === 'time') {
            sortCriteria['timeSlot.startTime'] = sortOrder === 'desc' ? -1 : 1;
        } else {
            sortCriteria[sortBy] = sortOrder === 'desc' ? -1 : 1;
        }

        const skip = (page - 1) * limit;

        const [slots, total] = await Promise.all([
            this.slotModel
                .find(filter)
                .sort(sortCriteria)
                .skip(skip)
                .limit(limit)
                .populate('venue', 'name address sportType')
                .populate('createdBy', 'firstName lastName')
                .lean(),
            this.slotModel.countDocuments(filter)
        ]);

        return {
            slots: slots as SlotDocument[],
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }

    // Get slot by ID
    async findOne(id: string): Promise<SlotDocument> {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid slot ID');
        }

        const slot = await this.slotModel
            .findById(id)
            .populate('venue', 'name address contactDetails rules policies')
            .populate('createdBy', 'firstName lastName')
            .populate('bookingDetails.playerId', 'firstName lastName mobileNumber');

        if (!slot) {
            throw new NotFoundException('Slot not found');
        }

        return slot;
    }

    // Update slot
    async update(id: string, updateSlotDto: UpdateSlotDto, managerId: string): Promise<SlotDocument> {
        const slot = await this.findOne(id);

        // Check permission
        if (slot.createdBy._id.toString() !== managerId) {
            throw new ForbiddenException('You do not have permission to update this slot');
        }

        // Prevent updating booked slots
        if (slot.status === 'booked' && updateSlotDto.status !== 'booked') {
            throw new BadRequestException('Cannot modify booked slots without proper cancellation');
        }

        // Validate time changes if provided
        if (updateSlotDto.timeSlot) {
            await this.validateSlotTime(
                slot.venue._id.toString(),
                slot.date.toISOString().split('T')[0],
                updateSlotDto.timeSlot,
                id
            );
            updateSlotDto['duration'] = this.calculateDuration(
                updateSlotDto.timeSlot.startTime,
                updateSlotDto.timeSlot.endTime
            );
        }

        Object.assign(slot, updateSlotDto);
        return slot.save();
    }

    // Book a slot
    async bookSlot(id: string, bookSlotDto: BookSlotDto): Promise<SlotDocument> {
        const slot = await this.findOne(id);

        // Validate slot can be booked
        if (!slot.canBeBooked()) {
            throw new BadRequestException('Slot is not available for booking');
        }

        // Verify player exists
        const player = await this.playerModel.findById(bookSlotDto.playerId);
        if (!player) {
            throw new NotFoundException('Player not found');
        }

        // Book the slot
        slot.bookSlot(bookSlotDto.playerId, {
            playerName: bookSlotDto.playerName,
            playerPhone: bookSlotDto.playerPhone,
            advancePaid: bookSlotDto.advancePaid,
            paymentMethod: bookSlotDto.paymentMethod,
            specialRequests: bookSlotDto.specialRequests,
        });

        const bookedSlot = await slot.save();

        // Update venue booking count
        const venue = await this.venueModel.findById(slot.venue._id);
        if (venue) {
            venue.totalBookings += 1;
            await venue.save();
        }

        return bookedSlot.populate(['venue', 'bookingDetails.playerId']);
    }

    // Cancel booking
    async cancelBooking(id: string, cancelBookingDto: CancelBookingDto, userId: string): Promise<SlotDocument> {
        const slot = await this.findOne(id);

        if (slot.status !== 'booked') {
            throw new BadRequestException('Slot is not booked');
        }

        if (!slot.bookingDetails) {
            throw new BadRequestException('No booking details found');
        }

        // Check if user can cancel (player who booked or manager)
        const canCancel = slot.bookingDetails.playerId?._id.toString() === userId ||
            slot.createdBy._id.toString() === userId;

        if (!canCancel) {
            throw new ForbiddenException('You do not have permission to cancel this booking');
        }

        if (!slot.isBookingCancellable()) {
            throw new BadRequestException('Booking cannot be cancelled at this time');
        }

        slot.cancelBooking();
        return slot.save();
    }

    // Update payment status
    async updatePaymentStatus(id: string, updatePaymentDto: UpdatePaymentStatusDto, managerId: string): Promise<SlotDocument> {
        const slot = await this.findOne(id);

        if (slot.createdBy._id.toString() !== managerId) {
            throw new ForbiddenException('You do not have permission to update payment status');
        }

        if (!slot.bookingDetails) {
            throw new BadRequestException('No booking found for this slot');
        }

        const paymentStatusEnum = updatePaymentDto.paymentStatus as 'pending' | 'paid' | 'partially-paid' | 'refunded';
        slot.bookingDetails.paymentStatus = paymentStatusEnum;

        if (updatePaymentDto.totalAmount) {
            slot.bookingDetails.totalAmount = updatePaymentDto.totalAmount;
        }

        return slot.save();
    }

    // Delete slot
    async remove(id: string, managerId: string): Promise<{ message: string }> {
        const slot = await this.findOne(id);

        if (slot.createdBy._id.toString() !== managerId) {
            throw new ForbiddenException('You do not have permission to delete this slot');
        }

        if (slot.status === 'booked') {
            throw new BadRequestException('Cannot delete booked slots');
        }

        await this.slotModel.findByIdAndDelete(id);

        // Update manager stats
        const manager = await this.managerModel.findById(managerId);
        if (manager) {
            manager.activeSlots = Math.max(0, manager.activeSlots - 1);
            await manager.save();
        }

        return { message: 'Slot deleted successfully' };
    }

    // Get slots by venue
    async findByVenue(venueId: string, query: Partial<SlotQueryDto> = {}): Promise<SlotDocument[]> {
        if (!Types.ObjectId.isValid(venueId)) {
            throw new BadRequestException('Invalid venue ID');
        }

        const filter: any = { venue: new Types.ObjectId(venueId) };

        if (query.status) filter.status = query.status;
        if (query.date) {
            const targetDate = new Date(query.date);
            filter.date = {
                $gte: new Date(targetDate.setHours(0, 0, 0, 0)),
                $lt: new Date(targetDate.setHours(23, 59, 59, 999))
            };
        }

        return this.slotModel
            .find(filter)
            .sort({ date: 1, 'timeSlot.startTime': 1 })
            .populate('createdBy', 'firstName lastName');
    }

    // Get slots by manager
    async findByManager(managerId: string, query: ManagerSlotsStatsDto = {}): Promise<SlotDocument[]> {
        if (!Types.ObjectId.isValid(managerId)) {
            throw new BadRequestException('Invalid manager ID');
        }

        const filter: any = { createdBy: new Types.ObjectId(managerId) };

        if (query.startDate || query.endDate) {
            filter.date = {};
            if (query.startDate) filter.date.$gte = new Date(query.startDate);
            if (query.endDate) filter.date.$lte = new Date(query.endDate);
        }

        if (query.venue) {
            filter.venue = new Types.ObjectId(query.venue);
        }

        return this.slotModel
            .find(filter)
            .sort({ date: -1, 'timeSlot.startTime': 1 })
            .populate('venue', 'name')
            .populate('bookingDetails.playerId', 'firstName lastName');
    }

    // Get player bookings
    async findByPlayer(playerId: string): Promise<SlotDocument[]> {
        if (!Types.ObjectId.isValid(playerId)) {
            throw new BadRequestException('Invalid player ID');
        }

        return this.slotModel
            .find({ 'bookingDetails.playerId': new Types.ObjectId(playerId) })
            .sort({ date: -1 })
            .populate('venue', 'name address contactDetails')
            .populate('createdBy', 'firstName lastName');
    }

    // Check slot availability
    async checkAvailability(venueId: string, date: string, timeSlot: { startTime: string; endTime: string }): Promise<{ available: boolean; conflictingSlots?: SlotDocument[] }> {
        const conflicts = await this.slotModel.find({
            venue: new Types.ObjectId(venueId),
            date: new Date(date),
            isActive: true,
            $or: [
                {
                    'timeSlot.startTime': { $lt: timeSlot.endTime },
                    'timeSlot.endTime': { $gt: timeSlot.startTime }
                }
            ]
        });

        return {
            available: conflicts.length === 0,
            conflictingSlots: conflicts.length > 0 ? conflicts : undefined
        };
    }

    // Get booking statistics for manager
    async getManagerStats(managerId: string, query: ManagerSlotsStatsDto = {}): Promise<any> {
        const filter: any = { createdBy: new Types.ObjectId(managerId) };

        if (query.startDate || query.endDate) {
            filter.date = {};
            if (query.startDate) filter.date.$gte = new Date(query.startDate);
            if (query.endDate) filter.date.$lte = new Date(query.endDate);
        }

        if (query.venue) {
            filter.venue = new Types.ObjectId(query.venue);
        }

        const stats = await this.slotModel.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    totalSlots: { $sum: 1 },
                    availableSlots: {
                        $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] }
                    },
                    bookedSlots: {
                        $sum: { $cond: [{ $eq: ['$status', 'booked'] }, 1, 0] }
                    },
                    completedSlots: {
                        $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                    },
                    totalRevenue: {
                        $sum: {
                            $cond: [
                                { $in: ['$status', ['booked', 'completed']] },
                                '$bookingDetails.totalAmount',
                                0
                            ]
                        }
                    },
                    averagePrice: { $avg: '$pricing.basePrice' }
                }
            }
        ]);

        return stats[0] || {
            totalSlots: 0,
            availableSlots: 0,
            bookedSlots: 0,
            completedSlots: 0,
            totalRevenue: 0,
            averagePrice: 0
        };
    }

    // Helper method to validate slot time doesn't conflict
    private async validateSlotTime(venueId: string, date: string, timeSlot: { startTime: string; endTime: string }, excludeSlotId?: string): Promise<void> {
        const filter: any = {
            venue: new Types.ObjectId(venueId),
            date: new Date(date),
            $or: [
                {
                    'timeSlot.startTime': { $lt: timeSlot.endTime },
                    'timeSlot.endTime': { $gt: timeSlot.startTime }
                }
            ]
        };

        if (excludeSlotId) {
            filter._id = { $ne: new Types.ObjectId(excludeSlotId) };
        }

        const conflictingSlot = await this.slotModel.findOne(filter);
        if (conflictingSlot) {
            throw new ConflictException('Time slot conflicts with existing slot');
        }
    }

    // Helper method to calculate duration
    private calculateDuration(startTime: string, endTime: string): number {
        const start = startTime.split(':').map(Number);
        const end = endTime.split(':').map(Number);
        const startMinutes = start[0] * 60 + start[1];
        const endMinutes = end[0] * 60 + end[1];
        return endMinutes - startMinutes;
    }
}