import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VenueController } from './controllers/venue.controller';
import { VenueService } from './services/venue.service';
import { Venue, VenueSchema } from './schemas/venue.schema';
import { Manager, ManagerSchema } from '../user/schemas/manager.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Venue.name, schema: VenueSchema },
            { name: Manager.name, schema: ManagerSchema },
        ])
    ],
    controllers: [VenueController],
    providers: [VenueService],
    exports: [VenueService],
})
export class VenueModule { }