import { Module } from '@nestjs/common';
import { AttachmentService } from './attachment.service';
import { AttachmentController } from './attachment.controller';
import { PrismaModule } from 'src/modules/prisma/prisma.module';

@Module({
  controllers: [AttachmentController],
  imports: [PrismaModule],
  providers: [AttachmentService],
})
export class AttachmentModule {}
