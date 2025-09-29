import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { Player, Gender } from '../src/modules/user/schemas/player.schema';
import { Manager } from '../src/modules/user/schemas/manager.schema';
import { Venue } from '../src/modules/turf/schemas/venue.schema';
import { Slot } from '../src/modules/turf/schemas/slot.schema';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';

async function seed() {
    console.log('🌱 Starting database seeding...');

    const app = await NestFactory.createApplicationContext(AppModule);

    const playerModel = app.get<Model<Player>>(getModelToken(Player.name));
    const managerModel = app.get<Model<Manager>>(getModelToken(Manager.name));
    const venueModel = app.get<Model<Venue>>(getModelToken(Venue.name));
    const slotModel = app.get<Model<Slot>>(getModelToken(Slot.name));

    try {
        // Clear existing data
        await playerModel.deleteMany({});
        await managerModel.deleteMany({});
        await venueModel.deleteMany({});
        await slotModel.deleteMany({});
        console.log('✅ Cleared existing data');

        // Create sample players
        const hashedPassword = await bcrypt.hash('password123', 10);

        const samplePlayers = [
            {
                mobileNumber: '9876543210',
                email: 'john@example.com',
                password: hashedPassword,
                firstName: 'John',
                lastName: 'Doe',
                gender: Gender.MALE,
                dateOfBirth: new Date('1990-01-15'),
                isVerified: true,
                role: 'player',
            },
            {
                mobileNumber: '9876543211',
                email: 'jane@example.com',
                password: hashedPassword,
                firstName: 'Jane',
                lastName: 'Smith',
                gender: Gender.FEMALE,
                dateOfBirth: new Date('1992-05-20'),
                isVerified: true,
                role: 'player',
            },
        ];

        await playerModel.insertMany(samplePlayers);
        console.log('✅ Created sample players');

        // Create sample managers
        const sampleManagers = [
            {
                mobileNumber: '9876543220',
                email: 'manager1@example.com',
                password: hashedPassword,
                firstName: 'Rajesh',
                lastName: 'Kumar',
                gender: Gender.MALE,
                dateOfBirth: new Date('1985-03-10'),
                panNumber: 'ABCDE1234F',
                isVerified: true,
                role: 'manager',
                businessName: 'Elite Sports Arena',
                businessType: 'Sports Complex',
            },
            {
                mobileNumber: '9876543221',
                email: 'manager2@example.com',
                password: hashedPassword,
                firstName: 'Priya',
                lastName: 'Sharma',
                gender: Gender.FEMALE,
                dateOfBirth: new Date('1988-07-15'),
                panNumber: 'FGHIJ5678K',
                isVerified: true,
                role: 'manager',
                businessName: 'Champions Cricket Ground',
                businessType: 'Cricket Academy',
            },
            {
                mobileNumber: '9876543222',
                email: 'manager3@example.com',
                password: hashedPassword,
                firstName: 'Amit',
                lastName: 'Patel',
                gender: Gender.MALE,
                dateOfBirth: new Date('1982-11-20'),
                panNumber: 'KLMNO9012P',
                isVerified: true,
                role: 'manager',
                businessName: 'Multi-Sport Complex',
                businessType: 'Sports Facility',
            },
        ];

        const createdManagers = await managerModel.insertMany(sampleManagers);
        console.log('✅ Created sample managers');

        // Create sample venues
        const sampleVenues = [
            {
                name: 'Elite Football Arena',
                description: 'Premium football facility with professional-grade turf and modern amenities. Perfect for competitive matches and training sessions.',
                address: {
                    street: '123 Sports Complex Road',
                    area: 'Sector 45',
                    city: 'Gurgaon',
                    state: 'Haryana',
                    pincode: '122003',
                    landmark: 'Near Metro Station'
                },
                coordinates: {
                    latitude: 28.4595,
                    longitude: 77.0266
                },
                contactDetails: {
                    phone: '+919876543220',
                    alternatePhone: '+919876543230',
                    email: 'elite@sportsarena.com',
                    whatsapp: '+919876543220'
                },
                rules: {
                    smokingAllowed: false,
                    alcoholAllowed: false,
                    petsAllowed: false,
                    dressCodes: ['sports wear', 'non-marking shoes'],
                    ageRestrictions: { minAge: 12 },
                    equipmentProvided: ['football', 'goalposts', 'corner flags'],
                    customRules: ['No spitting on ground', 'Respect other players', 'No aggressive behavior']
                },
                policies: {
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
                amenities: {
                    parkingAvailable: true,
                    parkingCapacity: 50,
                    changeRooms: true,
                    washrooms: true,
                    waterFacility: true,
                    firstAid: true,
                    cafeteria: true,
                    lockers: true,
                    shower: true,
                    lighting: true,
                    cctv: true,
                    security: true
                },
                sportType: 'football',
                gameFormats: ['5v5', '7v7', '11v11'],
                managers: [createdManagers[0]._id],
                status: 'active'
            },
            {
                name: 'Champions Cricket Ground',
                description: 'International standard cricket ground with excellent pitch conditions and world-class facilities for cricket enthusiasts.',
                address: {
                    street: '456 Cricket Stadium Lane',
                    area: 'Cyber City',
                    city: 'Gurgaon',
                    state: 'Haryana',
                    pincode: '122002',
                    landmark: 'Behind DLF Mall'
                },
                coordinates: {
                    latitude: 28.4949,
                    longitude: 77.0787
                },
                contactDetails: {
                    phone: '+919876543221',
                    alternatePhone: '+919876543231',
                    email: 'champions@cricket.com',
                    whatsapp: '+919876543221'
                },
                rules: {
                    smokingAllowed: false,
                    alcoholAllowed: false,
                    petsAllowed: false,
                    dressCodes: ['cricket whites', 'cricket shoes'],
                    ageRestrictions: { minAge: 10 },
                    equipmentProvided: ['stumps', 'bails', 'boundary markers'],
                    customRules: ['Maintain pitch quality', 'No food on ground', 'Respect umpire decisions']
                },
                policies: {
                    cancellationPolicy: {
                        freeUntilHours: 48,
                        partialRefundUntilHours: 12,
                        refundPercentage: { free: 100, partial: 60 }
                    },
                    reschedulePolicy: {
                        allowedTimes: 1,
                        freeUntilHours: 24
                    },
                    paymentPolicy: {
                        advanceRequired: true,
                        advancePercentage: 40,
                        acceptedMethods: ['card', 'upi', 'netbanking']
                    },
                    groupSizePolicy: {
                        minPlayers: 14,
                        maxPlayers: 30,
                        additionalChargePerExtraPlayer: 100
                    }
                },
                amenities: {
                    parkingAvailable: true,
                    parkingCapacity: 100,
                    changeRooms: true,
                    washrooms: true,
                    waterFacility: true,
                    firstAid: true,
                    cafeteria: true,
                    lockers: true,
                    shower: true,
                    lighting: true,
                    cctv: true,
                    security: true
                },
                sportType: 'cricket',
                gameFormats: ['T20', 'One Day', 'Test Match'],
                managers: [createdManagers[1]._id],
                status: 'active'
            },
            {
                name: 'Multi-Sport Complex',
                description: 'Versatile sports facility offering multiple courts for basketball, tennis, badminton, and volleyball. Perfect for diverse sporting activities.',
                address: {
                    street: '789 Sports Hub Avenue',
                    area: 'Golf Course Road',
                    city: 'Gurgaon',
                    state: 'Haryana',
                    pincode: '122001',
                    landmark: 'Near Golf Course'
                },
                coordinates: {
                    latitude: 28.4682,
                    longitude: 77.0704
                },
                contactDetails: {
                    phone: '+919876543222',
                    alternatePhone: '+919876543232',
                    email: 'info@multisport.com',
                    whatsapp: '+919876543222'
                },
                rules: {
                    smokingAllowed: false,
                    alcoholAllowed: false,
                    petsAllowed: false,
                    dressCodes: ['sports attire', 'non-marking shoes'],
                    ageRestrictions: { minAge: 8 },
                    equipmentProvided: ['balls', 'nets', 'rackets on request'],
                    customRules: ['Clean court after use', 'Book in advance', 'No loud music']
                },
                policies: {
                    cancellationPolicy: {
                        freeUntilHours: 12,
                        partialRefundUntilHours: 3,
                        refundPercentage: { free: 100, partial: 30 }
                    },
                    reschedulePolicy: {
                        allowedTimes: 3,
                        freeUntilHours: 6
                    },
                    paymentPolicy: {
                        advanceRequired: false,
                        advancePercentage: 0,
                        acceptedMethods: ['card', 'upi', 'cash']
                    },
                    groupSizePolicy: {
                        minPlayers: 2,
                        maxPlayers: 12,
                        additionalChargePerExtraPlayer: 30
                    }
                },
                amenities: {
                    parkingAvailable: true,
                    parkingCapacity: 30,
                    changeRooms: true,
                    washrooms: true,
                    waterFacility: true,
                    firstAid: true,
                    cafeteria: false,
                    lockers: true,
                    shower: false,
                    lighting: true,
                    cctv: true,
                    security: true
                },
                sportType: 'multi-sport',
                gameFormats: ['singles', 'doubles', 'team'],
                managers: [createdManagers[2]._id],
                status: 'active'
            }
        ];

        const createdVenues = await venueModel.insertMany(sampleVenues);
        console.log('✅ Created sample venues');

        // Create sample slots for the next 7 days
        const slots: any[] = [];
        const today = new Date();

        // Generate slots for each venue for the next 7 days
        for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
            const slotDate = new Date(today);
            slotDate.setDate(today.getDate() + dayOffset);
            slotDate.setHours(0, 0, 0, 0); // Set to start of day

            // Football Arena - 6 AM to 11 PM (1-hour slots)
            for (let hour = 6; hour < 23; hour++) {
                const startTime = `${hour.toString().padStart(2, '0')}:00`;
                const endTime = `${(hour + 1).toString().padStart(2, '0')}:00`;

                // Different pricing for peak hours (6-8 AM, 6-11 PM)
                const isPeakHour = (hour >= 6 && hour < 8) || (hour >= 18 && hour < 23);
                const isWeekend = slotDate.getDay() === 0 || slotDate.getDay() === 6;

                slots.push({
                    venue: createdVenues[0]._id, // Football Arena
                    date: new Date(slotDate),
                    timeSlot: { startTime, endTime },
                    duration: 60,
                    status: Math.random() > 0.7 ? 'booked' : 'available', // 30% booked
                    pricing: {
                        basePrice: 1200,
                        currency: 'INR',
                        discountPercentage: 0,
                        peakHourMultiplier: isPeakHour ? 1.5 : 1,
                        weekendMultiplier: isWeekend ? 1.2 : 1
                    },
                    createdBy: createdManagers[0]._id,
                    sportType: 'football',
                    gameFormat: '11v11',
                    minPlayers: 10,
                    maxPlayers: 22
                });
            }

            // Cricket Ground - 6 AM to 8 PM (3-hour slots)
            for (let hour = 6; hour < 18; hour += 3) {
                const startTime = `${hour.toString().padStart(2, '0')}:00`;
                const endTime = `${(hour + 3).toString().padStart(2, '0')}:00`;

                const isWeekend = slotDate.getDay() === 0 || slotDate.getDay() === 6;

                slots.push({
                    venue: createdVenues[1]._id, // Cricket Ground
                    date: new Date(slotDate),
                    timeSlot: { startTime, endTime },
                    duration: 180,
                    status: Math.random() > 0.6 ? 'booked' : 'available', // 40% booked
                    pricing: {
                        basePrice: 3000,
                        currency: 'INR',
                        discountPercentage: 0,
                        peakHourMultiplier: 1,
                        weekendMultiplier: isWeekend ? 1.3 : 1
                    },
                    createdBy: createdManagers[1]._id,
                    sportType: 'cricket',
                    gameFormat: 'T20',
                    minPlayers: 14,
                    maxPlayers: 30
                });
            }

            // Multi-Sport Complex - 6 AM to 11 PM (1-hour slots)
            for (let hour = 6; hour < 23; hour++) {
                const startTime = `${hour.toString().padStart(2, '0')}:00`;
                const endTime = `${(hour + 1).toString().padStart(2, '0')}:00`;

                const isPeakHour = (hour >= 17 && hour < 22);
                const isWeekend = slotDate.getDay() === 0 || slotDate.getDay() === 6;

                slots.push({
                    venue: createdVenues[2]._id, // Multi-Sport Complex
                    date: new Date(slotDate),
                    timeSlot: { startTime, endTime },
                    duration: 60,
                    status: Math.random() > 0.8 ? 'booked' : 'available', // 20% booked
                    pricing: {
                        basePrice: 800,
                        currency: 'INR',
                        discountPercentage: 0,
                        peakHourMultiplier: isPeakHour ? 1.3 : 1,
                        weekendMultiplier: isWeekend ? 1.15 : 1
                    },
                    createdBy: createdManagers[2]._id,
                    sportType: 'multi-sport',
                    gameFormat: 'team',
                    minPlayers: 2,
                    maxPlayers: 12
                });
            }
        }

        await slotModel.insertMany(slots);
        console.log(`✅ Created ${slots.length} sample slots for the next 7 days`);

        console.log('🎉 Database seeding completed successfully!');
    } catch (error) {
        console.error('❌ Error during seeding:', error);
    } finally {
        await app.close();
    }
}

seed();