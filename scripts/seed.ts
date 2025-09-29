import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { Player } from '../src/modules/user/schemas/player.schema';
import { Manager } from '../src/modules/user/schemas/manager.schema';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';

async function seed() {
    console.log('🌱 Starting database seeding...');

    const app = await NestFactory.createApplicationContext(AppModule);

    const playerModel = app.get<Model<Player>>(getModelToken(Player.name));
    const managerModel = app.get<Model<Manager>>(getModelToken(Manager.name));

    try {
        // Clear existing data
        await playerModel.deleteMany({});
        await managerModel.deleteMany({});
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
                isVerified: true,
                role: 'player',
            },
            {
                mobileNumber: '9876543211',
                email: 'jane@example.com',
                password: hashedPassword,
                firstName: 'Jane',
                lastName: 'Smith',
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
                firstName: 'Manager',
                lastName: 'One',
                isVerified: true,
                role: 'manager',
                businessName: 'Sports Arena',
                businessType: 'Sports Complex',
            },
        ];

        await managerModel.insertMany(sampleManagers);
        console.log('✅ Created sample managers');

        console.log('🎉 Database seeding completed successfully!');
    } catch (error) {
        console.error('❌ Error during seeding:', error);
    } finally {
        await app.close();
    }
}

seed();