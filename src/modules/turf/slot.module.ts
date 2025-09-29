import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SlotController } from './controllers/slot.controller';
import { SlotService } from './services/slot.service';
import { Slot, SlotSchema } from './schemas/slot.schema';
import { Venue, VenueSchema } from './schemas/venue.schema';
import { Manager, ManagerSchema } from '../user/schemas/manager.schema';
import { Player, PlayerSchema } from '../user/schemas/player.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Slot.name, schema: SlotSchema },
            { name: Venue.name, schema: VenueSchema },
            { name: Manager.name, schema: ManagerSchema },
            { name: Player.name, schema: PlayerSchema },
        ])
    ],
    controllers: [SlotController],
    providers: [SlotService],
    exports: [SlotService],
})
export class SlotModule { }