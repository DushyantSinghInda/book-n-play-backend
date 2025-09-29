import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PlayerController } from './player.controller';
import { ManagerController } from './manager.controller';
import { PlayerService } from './player.service';
import { ManagerService } from './manager.service';
import { Player, PlayerSchema } from './schemas/player.schema';
import { Manager, ManagerSchema } from './schemas/manager.schema';
import { AuthModule } from '../../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Player.name, schema: PlayerSchema },
      { name: Manager.name, schema: ManagerSchema }
    ]),
    forwardRef(() => AuthModule)
  ],
  controllers: [PlayerController, ManagerController],
  providers: [PlayerService, ManagerService],
  exports: [PlayerService, ManagerService]
})
export class UserModule { }