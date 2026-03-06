import {
  Body,
  Controller,
  Param,
  Post,
  UseGuards,
  Request,
  Get,
  Query,
  Delete,
} from '@nestjs/common';
import { CommentService } from './comment.service';
import { CommentDto } from './dto/comment-dto';
import type { Request as RequestType } from 'express';
import { UserDocument } from 'src/auth/schemas/user.schema';
import { AccessGuard } from 'src/auth/guards/access.guard';

@Controller()
export class CommentController {
  constructor(private commentService: CommentService) {}

  @UseGuards(AccessGuard)
  @Post('/blog/:blogId/comments')
  async create(
    @Body() dto: CommentDto,
    @Param('blogId') blogId: string,
    @Request() request: RequestType,
  ) {
    const userId = String((request.user as UserDocument)._id);

    const result = await this.commentService.create(dto, userId, blogId);

    return {
      message: 'Yorum atıldı',
      data: result,
    };
  }

  @Get('/blog/:blogId/comments')
  async findAll(
    @Param('blogId') blogId: string,
    @Query('page') page: number,
    @Query('limit') limit: number,
  ) {
    const result = await this.commentService.findAll(blogId, page, limit);

    return {
      message: 'Yorumlar listesi',
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
      data: result.comments,
    };
  }

  @UseGuards(AccessGuard)
  @Delete('/blog/:blogId/comments/:commentId')
  async delete(
    @Param('blogId') blogId: string,
    @Param('commentId') commentId: string,
    @Request() request: RequestType,
  ) {
    const userId = String((request.user as UserDocument)._id);

    await this.commentService.delete(blogId, commentId, userId);

    return { message: 'Yorum silindi', data: null };
  }
}
