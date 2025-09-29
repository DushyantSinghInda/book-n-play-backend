import { Injectable, ConflictException, UnauthorizedException, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Manager, ManagerDocument } from './schemas/manager.schema';
import {
  CreateManagerDto,
  UpdateManagerDto,
  BankAccountDetailsDto,
  UploadDocumentDto,
  VerifyManagerDto,
  RateManagerDto,
  ManagerResponseDto,
  ManagerListResponseDto,
  ManagerStatsDto
} from './dto/manager.dto';
import { SecurityHelpers } from './schemas/security.interface';

@Injectable()
export class ManagerService {
  constructor(
    @InjectModel(Manager.name) private managerModel: Model<ManagerDocument>,
  ) { }

  async create(createManagerDto: CreateManagerDto): Promise<ManagerResponseDto> {
    // Check if manager already exists
    const existingManager = await this.managerModel.findOne({
      $or: [
        { mobileNumber: createManagerDto.mobileNumber },
        { email: createManagerDto.email },
        { panNumber: createManagerDto.panNumber },
        ...(createManagerDto.googleId ? [{ googleId: createManagerDto.googleId }] : [])
      ]
    });

    if (existingManager) {
      if (existingManager.mobileNumber === createManagerDto.mobileNumber) {
        throw new ConflictException('Mobile number already registered');
      }
      if (existingManager.email === createManagerDto.email) {
        throw new ConflictException('Email already registered');
      }
      if (existingManager.panNumber === createManagerDto.panNumber) {
        throw new ConflictException('PAN number already registered');
      }
      if (existingManager.googleId === createManagerDto.googleId) {
        throw new ConflictException('Google account already linked');
      }
    }

    // Normalize mobile number
    createManagerDto.mobileNumber = SecurityHelpers.sanitizePhoneNumber(createManagerDto.mobileNumber);
    if (createManagerDto.alternateNumber) {
      createManagerDto.alternateNumber = SecurityHelpers.sanitizePhoneNumber(createManagerDto.alternateNumber);
    }

    // Create new manager
    const manager = new this.managerModel(createManagerDto);

    // Generate unique session key
    manager.uniqueKey = SecurityHelpers.generateUniqueKey();

    await manager.save();
    return this.sanitizeManagerResponse(manager);
  }

  async findById(id: string): Promise<ManagerResponseDto> {
    const manager = await this.managerModel.findById(id);
    if (!manager || manager.isDeleted) {
      throw new NotFoundException('Manager not found');
    }
    return this.sanitizeManagerResponse(manager);
  }

  async findByEmail(email: string): Promise<ManagerDocument | null> {
    return this.managerModel.findOne({
      email: email.toLowerCase(),
      isDeleted: false
    });
  }

  async findByPAN(panNumber: string): Promise<ManagerDocument | null> {
    return this.managerModel.findOne({
      panNumber: panNumber.toUpperCase(),
      isDeleted: false
    });
  }

  async update(id: string, updateManagerDto: UpdateManagerDto): Promise<ManagerResponseDto> {
    const manager = await this.managerModel.findById(id);
    if (!manager || manager.isDeleted) {
      throw new NotFoundException('Manager not found');
    }

    // Check for conflicts if updating unique fields
    if (updateManagerDto.email && updateManagerDto.email !== manager.email) {
      const existingManager = await this.managerModel.findOne({
        email: updateManagerDto.email,
        _id: { $ne: id }
      });
      if (existingManager) {
        throw new ConflictException('Email already registered');
      }
    }

    if (updateManagerDto.panNumber && updateManagerDto.panNumber !== manager.panNumber) {
      const existingManager = await this.managerModel.findOne({
        panNumber: updateManagerDto.panNumber,
        _id: { $ne: id }
      });
      if (existingManager) {
        throw new ConflictException('PAN number already registered');
      }
    }

    // Normalize phone numbers
    if (updateManagerDto.alternateNumber) {
      updateManagerDto.alternateNumber = SecurityHelpers.sanitizePhoneNumber(updateManagerDto.alternateNumber);
    }

    Object.assign(manager, updateManagerDto);
    await manager.save();
    return this.sanitizeManagerResponse(manager);
  }

  async updateBankDetails(id: string, bankDetails: BankAccountDetailsDto): Promise<ManagerResponseDto> {
    const manager = await this.managerModel.findById(id);
    if (!manager || manager.isDeleted) {
      throw new NotFoundException('Manager not found');
    }

    manager.bankAccountDetails = bankDetails;
    await manager.save();
    return this.sanitizeManagerResponse(manager);
  }

  async uploadDocument(id: string, uploadDocumentDto: UploadDocumentDto): Promise<ManagerResponseDto> {
    const manager = await this.managerModel.findById(id);
    if (!manager || manager.isDeleted) {
      throw new NotFoundException('Manager not found');
    }

    const { documentType, documentUrl } = uploadDocumentDto;

    switch (documentType) {
      case 'pan_card':
        manager.panCardDocument = documentUrl;
        break;
      case 'bank_document':
        manager.bankDocument = documentUrl;
        break;
      case 'address_proof':
        manager.addressProofDocument = documentUrl;
        break;
      default:
        throw new BadRequestException('Invalid document type');
    }

    // Update verification status if all documents are uploaded
    if (manager.panCardDocument && manager.bankDocument && manager.addressProofDocument) {
      manager.verificationStatus = 'in_review';
    }

    await manager.save();
    return this.sanitizeManagerResponse(manager);
  }

  async verifyManager(verifyManagerDto: VerifyManagerDto, adminId: string): Promise<ManagerResponseDto> {
    const { managerId, status, verificationNotes } = verifyManagerDto;

    const manager = await this.managerModel.findById(managerId);
    if (!manager || manager.isDeleted) {
      throw new NotFoundException('Manager not found');
    }

    manager.verificationStatus = status;
    manager.verificationNotes = verificationNotes;

    if (status === 'verified') {
      manager.isApproved = true;
      manager.approvedAt = new Date();
      manager.approvedBy = adminId;
      manager.isPanVerified = true; // Assume PAN is verified during admin verification
    } else if (status === 'rejected') {
      manager.isApproved = false;
    }

    await manager.save();
    return this.sanitizeManagerResponse(manager);
  }

  async rateManager(managerId: string, rateManagerDto: RateManagerDto): Promise<ManagerResponseDto> {
    const manager = await this.managerModel.findById(managerId);
    if (!manager || manager.isDeleted) {
      throw new NotFoundException('Manager not found');
    }

    if (!manager.isApproved || manager.verificationStatus !== 'verified') {
      throw new ForbiddenException('Cannot rate unverified manager');
    }

    // Update rating using the schema method
    manager.updateRating(rateManagerDto.rating);
    await manager.save();

    // TODO: Save individual rating/review record for detailed tracking

    return this.sanitizeManagerResponse(manager);
  }

  async getManagersByStatus(status: string, page: number = 1, limit: number = 20): Promise<ManagerListResponseDto> {
    const skip = (page - 1) * limit;

    const query: any = {
      isDeleted: false
    };

    if (status !== 'all') {
      query.verificationStatus = status;
    }

    const [managers, total] = await Promise.all([
      this.managerModel.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
      this.managerModel.countDocuments(query)
    ]);

    return {
      managers: managers.map(manager => this.sanitizeManagerResponse(manager)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getTopRatedManagers(limit: number = 10): Promise<ManagerResponseDto[]> {
    const managers = await this.managerModel
      .find({
        isDeleted: false,
        isApproved: true,
        verificationStatus: 'verified',
        totalRatings: { $gt: 0 }
      })
      .sort({ averageRating: -1, totalRatings: -1 })
      .limit(limit);

    return managers.map(manager => this.sanitizeManagerResponse(manager));
  }

  async searchManagers(searchTerm: string, page: number = 1, limit: number = 20): Promise<ManagerListResponseDto> {
    const skip = (page - 1) * limit;

    const query = {
      isDeleted: false,
      isApproved: true,
      verificationStatus: 'verified',
      $or: [
        { firstName: { $regex: searchTerm, $options: 'i' } },
        { lastName: { $regex: searchTerm, $options: 'i' } },
        { businessType: { $regex: searchTerm, $options: 'i' } },
        { businessDescription: { $regex: searchTerm, $options: 'i' } }
      ]
    };

    const [managers, total] = await Promise.all([
      this.managerModel.find(query).skip(skip).limit(limit).sort({ averageRating: -1 }),
      this.managerModel.countDocuments(query)
    ]);

    return {
      managers: managers.map(manager => this.sanitizeManagerResponse(manager)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getManagerStats(): Promise<ManagerStatsDto> {
    const stats = await this.managerModel.aggregate([
      {
        $group: {
          _id: null,
          totalManagers: { $sum: 1 },
          approvedManagers: { $sum: { $cond: [{ $eq: ['$isApproved', true] }, 1, 0] } },
          pendingVerification: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'pending'] }, 1, 0] } },
          inReview: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'in_review'] }, 1, 0] } },
          verified: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'verified'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'rejected'] }, 1, 0] } },
          totalTurfs: { $sum: '$totalTurfs' },
          totalBookings: { $sum: '$totalBookings' },
          averageRating: { $avg: '$averageRating' }
        }
      }
    ]);

    const result = stats[0] || {};

    return {
      totalManagers: result.totalManagers || 0,
      approvedManagers: result.approvedManagers || 0,
      pendingVerification: result.pendingVerification || 0,
      rejectedApplications: result.rejected || 0,
      averageRating: result.averageRating || 0,
      totalTurfs: result.totalTurfs || 0,
      totalBookings: result.totalBookings || 0
    };
  }

  async incrementTurfCount(id: string): Promise<void> {
    await this.managerModel.findByIdAndUpdate(id, {
      $inc: { totalTurfs: 1 }
    });
  }

  async decrementTurfCount(id: string): Promise<void> {
    await this.managerModel.findByIdAndUpdate(id, {
      $inc: { totalTurfs: -1 }
    });
  }

  async incrementBookingCount(id: string): Promise<void> {
    await this.managerModel.findByIdAndUpdate(id, {
      $inc: { totalBookings: 1 }
    });
  }

  async deactivateAccount(id: string): Promise<{ message: string }> {
    const manager = await this.managerModel.findById(id);
    if (!manager || manager.isDeleted) {
      throw new NotFoundException('Manager not found');
    }

    manager.isActive = false;
    manager.isApproved = false;
    await manager.save();

    return { message: 'Manager account deactivated successfully' };
  }

  async deleteAccount(id: string): Promise<{ message: string }> {
    const manager = await this.managerModel.findById(id);
    if (!manager || manager.isDeleted) {
      throw new NotFoundException('Manager not found');
    }

    manager.isDeleted = true;
    manager.isActive = false;
    manager.isApproved = false;
    await manager.save();

    return { message: 'Manager account deleted successfully' };
  }

  private sanitizeManagerResponse(manager: ManagerDocument): ManagerResponseDto {
    const sanitized = manager.toObject();

    // Remove sensitive fields
    delete sanitized.password;
    delete sanitized.otp;
    delete sanitized.otpExpiry;
    delete sanitized.failedLoginAttempts;
    delete sanitized.accountLockedUntil;
    delete sanitized.uniqueKey;
    delete sanitized.isDeleted;

    // Mask sensitive data
    if (sanitized.panNumber) {
      sanitized.panNumber = sanitized.panNumber.slice(0, 4) + '***' + sanitized.panNumber.slice(-1);
    }

    if (sanitized.bankAccountDetails?.accountNumber) {
      sanitized.bankAccountDetails.accountNumber =
        sanitized.bankAccountDetails.accountNumber.slice(0, 4) + '***' +
        sanitized.bankAccountDetails.accountNumber.slice(-4);
    }

    return sanitized as ManagerResponseDto;
  }

  // Additional utility methods for admin operations
  async getAllPendingVerifications(): Promise<ManagerResponseDto[]> {
    const managers = await this.managerModel.find({
      verificationStatus: { $in: ['pending', 'in_review'] },
      isDeleted: false
    }).sort({ createdAt: 1 });

    return managers.map(manager => this.sanitizeManagerResponse(manager));
  }

  async updateVerificationStatus(id: string, status: string, notes?: string): Promise<ManagerResponseDto> {
    const manager = await this.managerModel.findById(id);
    if (!manager || manager.isDeleted) {
      throw new NotFoundException('Manager not found');
    }

    manager.verificationStatus = status;
    if (notes) {
      manager.verificationNotes = notes;
    }

    await manager.save();
    return this.sanitizeManagerResponse(manager);
  }
}