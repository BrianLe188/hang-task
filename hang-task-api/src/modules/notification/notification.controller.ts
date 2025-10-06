import { Controller, Delete, Get, Param, Query } from '@nestjs/common';
import { NotificationService } from './notification.service';
import {
  CountNotificationDto,
  SearchNotificationDto,
} from './dtos/search-notification.dto';
import { ApiResponse } from 'src/common/api-response';
import { searchParamsToArray } from 'src/common/parser';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get('/')
  async getNotifications(@Query() query: SearchNotificationDto) {
    const { page = 1, take = 10, receiverId, orderBy } = query;

    const skip = page * take - take;

    const where = {
      ...(receiverId ? { receiverId } : {}),
    };

    const rows = await this.notificationService.notifications({
      skip,
      take,
      where,
      orderBy: searchParamsToArray(orderBy),
    });

    const total = await this.notificationService.countNotification(where);

    const totalPages = Math.ceil(total / take);

    return new ApiResponse({ rows, total, totalPages }, 200);
  }

  @Get('count')
  async countNotification(@Query() query: CountNotificationDto) {
    const { receiverId } = query;

    const where = {
      ...(receiverId ? { receiverId } : {}),
    };

    const total = await this.notificationService.countNotification(where);

    return new ApiResponse(total, 200);
  }

  @Delete(':id')
  async deleteNotification(@Param('id') id: number) {
    await this.notificationService.deleteNotification({ id });

    return new ApiResponse(null, 204, 'User deleted');
  }
}
