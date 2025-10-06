import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/modules/prisma/prisma.module';
import { ActivityController } from './activity.controller';
import { ActivityService } from './activity.service';
import { ActivityGateway } from './activity.gateway';

@Module({
  imports: [PrismaModule],
  providers: [ActivityService, ActivityGateway],
  controllers: [ActivityController],
})
export class ActivityModule {}
