import { Module } from '@nestjs/common';
import { VenueModule } from './venue.module';
import { SlotModule } from './slot.module';

@Module({
    imports: [VenueModule, SlotModule],
    exports: [VenueModule, SlotModule],
})
export class TurfModule { }