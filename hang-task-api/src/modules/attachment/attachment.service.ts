import { Injectable } from '@nestjs/common';
import { Attachment, Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';
import { basename, extname } from 'path';
import { PrismaService } from 'src/modules/prisma/prisma.service';

@Injectable()
export class AttachmentService {
  constructor(private readonly prisma: PrismaService) {}

  private buildUniqueName(base: string, ext: string) {
    const suffix = Date.now() + '-' + randomBytes(6).toString('hex');
    return `${base}-${suffix}${ext}`;
  }

  uniqueFileName(file: Express.Multer.File): string {
    const ext = extname(file.originalname);
    const baseName = basename(file.originalname, ext);
    return this.buildUniqueName(baseName, ext);
  }

  uniqueFileNameStr(name: string): string {
    const ext = extname(name);
    const baseName = basename(name, ext);
    return this.buildUniqueName(baseName, ext);
  }

  async createAttachment(
    data: Prisma.AttachmentUncheckedCreateInput,
  ): Promise<Attachment> {
    return this.prisma.attachment.create({
      data,
    });
  }

  async attachments(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.AttachmentWhereUniqueInput;
    where?: Prisma.AttachmentWhereInput;
    orderBy?: Prisma.AttachmentOrderByWithRelationInput[];
  }): Promise<Attachment[]> {
    const { skip, take, cursor, where, orderBy } = params;
    return this.prisma.attachment.findMany({
      skip,
      take,
      cursor,
      where,
      orderBy,
    });
  }

  async countAttachment(where?: Prisma.AttachmentWhereInput): Promise<number> {
    return this.prisma.attachment.count({ where });
  }

  async deleteAttachment(
    where: Prisma.AttachmentWhereUniqueInput,
  ): Promise<Attachment> {
    return this.prisma.attachment.delete({
      where,
    });
  }
}
