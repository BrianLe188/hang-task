import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ApiResponse } from 'src/common/api-response';
import { searchParamsToArray } from 'src/common/parser';
import type { JwtPayload } from 'src/common/types/auth';
import { AuthDecorator } from 'src/decorators/auth.decorator';
import { AuthGuard } from 'src/guards/auth.guard';
import { ActivityService } from './activity.service';
import { CreateActivityDto } from './dtos/create-activity.dto';
import { SearchActivityDto } from './dtos/search-activity.dto';
import { UpdateActivityDto } from './dtos/update-activity.dto';
import { ActivityGateway } from './activity.gateway';

@Controller('activities')
@UseGuards(AuthGuard)
@ApiBearerAuth('access-token')
export class ActivityController {
  constructor(
    private readonly activityService: ActivityService,
    private readonly activityGateway: ActivityGateway,
  ) {}

  @Post('/')
  async createActivity(
    @Body() body: CreateActivityDto,
    @AuthDecorator() user: JwtPayload,
  ) {
    const payload = {
      ...body,
      creatorId: user.id,
    };

    const activity = await this.activityService.createActivity(payload, {
      creator: true,
    });

    if (body?.taskId) {
      this.activityGateway.sendActivity(body.taskId, 'new-activity', activity);
    }

    return new ApiResponse(activity, 201);
  }

  @Get('/')
  async getActivities(@Query() query: SearchActivityDto) {
    const { page = 1, take = 10, orderBy, type, taskId } = query;

    const skip = page * take - take;

    const where = {
      ...(type ? { type } : {}),
      ...(taskId ? { taskId } : {}),
    };

    const rows = await this.activityService.activities({
      skip,
      take,
      where,
      orderBy: searchParamsToArray(orderBy),
      include: { creator: true },
    });

    const total = await this.activityService.countActivity(where);

    const totalPages = Math.ceil(total / take);

    return new ApiResponse({ rows, total, totalPages }, 200);
  }

  @Get(':id')
  async getActivityById(@Param('id') id: number) {
    const activity = await this.activityService.activity({ id });
    return new ApiResponse(activity, 200);
  }

  @Put(':id')
  async updateActivity(
    @Param('id') id: number,
    @Body() body: UpdateActivityDto,
  ) {
    const updated = await this.activityService.updateActivity({
      where: { id },
      data: body,
    });
    return new ApiResponse(updated, 200);
  }

  @Delete(':id')
  async deleteActivity(@Param('id') id: number) {
    await this.activityService.deleteActivity({ id });

    return new ApiResponse(null, 204, 'Activity deleted');
  }
}
