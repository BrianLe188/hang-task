/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Headers,
  InternalServerErrorException,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AttachmentService } from './attachment.service';
import type { Request } from 'express';
import { basename, join } from 'path';
import { createReadStream, createWriteStream } from 'fs';
import { mkdir, rm, stat, unlink, writeFile } from 'fs/promises';
import { pipeline } from 'stream/promises';
import { ApiResponse } from 'src/common/api-response';
import { FileInterceptor } from '@nestjs/platform-express';
import { SearchAttachmentDto } from './dtos/search-attachment.dto';
import { searchParamsToArray } from 'src/common/parser';
import { AuthGuard } from 'src/guards/auth.guard';
import { STATIC_DIR, UPLOAD_DIR } from 'src/common/constants';

@Controller('attachments')
@UseGuards(AuthGuard)
export class AttachmentController {
  constructor(private readonly attachmentService: AttachmentService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 100 * 1024 * 1024,
            message: 'File size must not exceed 100MB.',
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Headers('x-pointer-key') pointerKey: string,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (!pointerKey) {
      throw new BadRequestException('Missing pointer key');
    }

    await mkdir(UPLOAD_DIR, { recursive: true });

    const fileName = this.attachmentService.uniqueFileName(file);

    const finalPath = join(UPLOAD_DIR, fileName);

    await writeFile(finalPath, file.buffer);

    const staticFilePath = `${STATIC_DIR}/${fileName}`;

    const payload = {
      path: staticFilePath,
      name: file.originalname,
      size: file.size,
      pointerKey,
    };

    const attachment = await this.attachmentService.createAttachment(payload);

    return new ApiResponse(
      {
        status: 'success',
        fileName,
        filePath: staticFilePath,
        attachmentId: attachment.id,
      },
      201,
    );
  }

  @Post('upload-chunk')
  async uploadChunk(
    @Headers('x-pointer-key') pointerKey: string,
    @Headers('x-filename') fileName: string,
    @Headers('x-chunk-index') chunkIndex: number,
    @Req() request: Request,
  ) {
    const chunkNumber = Number(chunkIndex);

    if (Number.isNaN(chunkNumber)) {
      return new BadRequestException('Invalid chunk index.');
    }

    const baseName = basename(fileName);

    const chunkDir = join(process.cwd(), 'uploads', 'chunks', pointerKey);

    await mkdir(chunkDir, { recursive: true });

    const chunkPath = join(chunkDir, `${baseName}-${chunkIndex}`);

    const writeStream = createWriteStream(chunkPath);

    request.on('aborted', () => {
      unlink(chunkPath).catch(() => {});
    });

    try {
      await pipeline(request, writeStream);

      return new ApiResponse({ chunkIndex, status: 'success' }, 201);
    } catch (error) {
      console.error('Pipeline failed:', error);

      try {
        await unlink(chunkPath);
      } catch (unlinkError) {
        console.error('Error on unlink:', unlinkError);
      }

      return new ApiResponse({ chunkIndex, status: 'error' }, 500);
    }
  }

  @Post('merge-chunks')
  async mergeChunks(
    @Headers('x-filename') fileName: string,
    @Headers('x-total-chunk') totalChunks: number,
    @Headers('x-pointer-key') pointerKey: string,
    @Req() _request: Request,
  ) {
    const baseName = basename(fileName);

    const chunkDir = join(process.cwd(), 'uploads', 'chunks', pointerKey);

    await mkdir(UPLOAD_DIR, { recursive: true });

    const uniqueFileName = this.attachmentService.uniqueFileNameStr(fileName);

    const filePath = join(UPLOAD_DIR, uniqueFileName);

    const writeStream = createWriteStream(filePath);

    try {
      for (let i = 0; i < Number(totalChunks); i++) {
        const chunkPath = join(chunkDir, `${baseName}-${i}`);
        await new Promise<void>((resolve, reject) => {
          const readStream = createReadStream(chunkPath);
          readStream.on('error', reject);
          readStream.on('end', resolve);
          readStream.pipe(writeStream, { end: false });
        });
      }

      writeStream.end();

      const staticFilePath = `${STATIC_DIR}/${uniqueFileName}`;

      const { size } = await stat(filePath);

      const payload = {
        path: staticFilePath,
        name: fileName,
        size,
        pointerKey,
      };

      const attachment = await this.attachmentService.createAttachment(payload);

      await rm(chunkDir, { recursive: true, force: true });

      return new ApiResponse(
        {
          status: 'success',
          fileName,
          filePath: staticFilePath,
          attachemntId: attachment.id,
        },
        201,
      );
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  @Get('/')
  async getAttachments(@Query() query: SearchAttachmentDto) {
    const { page = 1, take = 10, pointerKey, orderBy } = query;

    const skip = page * take - take;

    const where = {
      ...(pointerKey ? { pointerKey } : {}),
    };

    const rows = await this.attachmentService.attachments({
      skip,
      take,
      where,
      orderBy: searchParamsToArray(orderBy),
    });

    const total = await this.attachmentService.countAttachment(where);

    return new ApiResponse({ rows, total }, 200);
  }

  @Delete(':id')
  async deleteAttachment(@Param('id') id: number) {
    const attachment = await this.attachmentService.deleteAttachment({ id });

    const filePath = join(
      UPLOAD_DIR,
      attachment.path.replace(`${STATIC_DIR}/`, ''),
    );

    try {
      await unlink(filePath);
    } catch (error) {
      console.error(error);
    }

    return new ApiResponse(null, 204, 'Attachment deleted');
  }
}
