import { Injectable } from '@nestjs/common';
import { Activity, Prisma } from '@prisma/client';
import { PrismaService } from 'src/modules/prisma/prisma.service';

@Injectable()
export class ActivityService {
  constructor(private readonly prisma: PrismaService) {}

  async activity(
    activityWhereUniqueInput: Prisma.ActivityWhereUniqueInput,
    include?: Prisma.ActivityInclude,
  ): Promise<Activity | null> {
    return this.prisma.activity.findUnique({
      where: activityWhereUniqueInput,
      include,
    });
  }

  async activities(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.ActivityWhereUniqueInput;
    where?: Prisma.ActivityWhereInput;
    orderBy?: Prisma.ActivityOrderByWithRelationInput[];
    include?: Prisma.ActivityInclude;
  }): Promise<Activity[]> {
    const { skip, take, cursor, where, orderBy, include } = params;
    return this.prisma.activity.findMany({
      skip,
      take,
      cursor,
      where,
      orderBy,
      include,
    });
  }

  async createActivity(
    data: Prisma.ActivityCreateInput,
    include?: Prisma.ActivityInclude,
  ): Promise<Activity> {
    return this.prisma.activity.create({
      data,
      include,
    });
  }

  async updateActivity(params: {
    where: Prisma.ActivityWhereUniqueInput;
    data: Prisma.ActivityUpdateInput;
  }): Promise<Activity> {
    const { data, where } = params;
    return this.prisma.activity.update({
      data,
      where,
    });
  }

  async deleteActivity(
    where: Prisma.ActivityWhereUniqueInput,
  ): Promise<Activity> {
    return this.prisma.activity.delete({
      where,
    });
  }

  async countActivity(where?: Prisma.ActivityWhereInput): Promise<number> {
    return this.prisma.activity.count({ where });
  }
}
