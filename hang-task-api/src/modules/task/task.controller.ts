import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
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
import { NotificationGateway } from 'src/modules/notification/notification.gateway';
import { UserService } from 'src/modules/user/user.service';
import { CreateTaskDto } from './dtos/create-task.dto';
import { SearchTaskDto } from './dtos/search-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';
import { TaskService } from './task.service';

@Controller('tasks')
@UseGuards(AuthGuard)
@ApiBearerAuth('access-token')
export class TaskController {
  constructor(
    private readonly taskService: TaskService,
    private readonly userService: UserService,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  @Post('/')
  async createTask(
    @Body() body: CreateTaskDto,
    @AuthDecorator() user: JwtPayload,
  ) {
    const payload = {
      ...body,
      ...(body?.reviewerId ? {} : { reviewerId: user.id }),
    };

    const task = await this.taskService.createTask(payload);

    if (task?.assigneeId) {
      await this.notificationGateway.sendNotification(
        task.assigneeId,
        'new-notification',
        {
          template: 'You are given a new task',
          extra: {
            taskId: task.id,
          },
        },
      );
    }

    return new ApiResponse(task, 201);
  }

  @Get('/')
  async getTasks(@Query() query: SearchTaskDto) {
    const {
      page = 1,
      take = 10,
      title,
      reviewerId,
      assigneeId,
      orderBy,
      from,
      to,
    } = query;

    const skip = page * take - take;

    const where = {
      ...(title ? { title: { contains: title } } : {}),
      ...(reviewerId ? { reviewerId } : {}),
      ...(assigneeId ? { assigneeId } : {}),
      ...(from ? { createdAt: { gte: from } } : {}),
      ...(to ? { dueDate: { lte: to } } : {}),
    };

    const rows = await this.taskService.tasks({
      skip,
      take,
      where,
      include: {
        reviewer: { select: this.userService.privateUserSelectFields },
        assignee: { select: this.userService.privateUserSelectFields },
      },
      orderBy: searchParamsToArray(orderBy),
    });

    const total = await this.taskService.countTask(where);

    return new ApiResponse({ rows, total }, 200);
  }

  @Get(':id')
  async getTaskById(@Param('id') id: number) {
    const task = await this.taskService.task(
      { id },
      {
        reviewer: { select: this.userService.privateUserSelectFields },
        assignee: { select: this.userService.privateUserSelectFields },
      },
    );

    return new ApiResponse(task, 200);
  }

  @Put(':id')
  async updateTask(@Param('id') id: number, @Body() body: UpdateTaskDto) {
    const task = await this.taskService.task({ id });

    if (!task) {
      throw new NotFoundException('Task not found.');
    }

    const updated = await this.taskService.updateTask({
      where: { id },
      data: body,
    });

    if (updated?.assigneeId && updated.assigneeId !== task.assigneeId) {
      await this.notificationGateway.sendNotification(
        updated.assigneeId,
        'new-notification',
        {
          template: `You are given a new task`,
          extra: {
            taskId: updated.id,
          },
        },
      );
    }

    return new ApiResponse(updated, 200);
  }

  @Delete(':id')
  async deleteTask(@Param('id') id: number) {
    await this.taskService.deleteTask({ id });

    return new ApiResponse(null, 204, 'Task deleted');
  }
}
