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
import { ApiResponse } from 'src/common/api-response';
import { SearchUserDto } from './dtos/search-user.dto';
import { UserService } from './user.service';
import { AuthGuard } from 'src/guards/auth.guard';
import { CreateUserDto } from './dtos/create-user.dto';
import { searchParamsToArray } from 'src/common/parser';
import { UpdateUserDto } from './dtos/update-user.dto';
import { hashPassword } from 'src/common/hash';
import { join } from 'path';
import { stat, unlink } from 'fs/promises';
import { STATIC_DIR, UPLOAD_DIR } from 'src/common/constants';

@Controller('users')
@UseGuards(AuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('/')
  async getUsers(@Query() query: SearchUserDto) {
    const { page = 1, take = 10, name, email, orderBy } = query;

    const skip = page * take - take;

    const where = {
      ...(name ? { name: { contains: name } } : {}),
      ...(email ? { email: { contains: email } } : {}),
    };

    const rows = await this.userService.users({
      skip,
      take,
      where,
      orderBy: searchParamsToArray(orderBy),
      select: this.userService.privateUserSelectFields,
    });

    const total = await this.userService.countUser(where);

    const totalPages = Math.ceil(total / take);

    return new ApiResponse({ rows, total, totalPages }, 200);
  }

  @Post('/')
  async createUser(@Body() body: CreateUserDto) {
    const hashedPassword = await hashPassword(body.password);

    const user = await this.userService.createUser({
      ...body,
      password: hashedPassword,
    });

    return new ApiResponse(user, 201);
  }

  @Get(':id')
  async getUserById(@Param('id') id: number) {
    const user = await this.userService.user(
      { id },
      this.userService.privateUserSelectFields,
    );

    return new ApiResponse(user, 200);
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: number) {
    await this.userService.deleteUser({ id });

    return new ApiResponse(null, 204, 'User deleted');
  }

  @Put(':id')
  async updateUser(@Param('id') id: number, @Body() body: UpdateUserDto) {
    const { password, picture } = body;

    const user = await this.userService.user({ id }, { picture: true });

    if (!user) throw new NotFoundException('User not found.');

    if (user.picture && picture) {
      const filePath = join(
        UPLOAD_DIR,
        user.picture.replace(`${STATIC_DIR}/`, ''),
      );
      if (await stat(filePath)) {
        await unlink(filePath);
      }
    }

    if (password) {
      body.password = await hashPassword(password);
    }

    const updated = await this.userService.updateUser({
      where: { id },
      data: body,
      select: this.userService.privateUserSelectFields,
    });

    return new ApiResponse(updated, 200);
  }
}
