import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CommentDto } from './dto/comment-dto';
import { InjectModel } from '@nestjs/mongoose';
import { Comment, CommentDocument } from './schemas/comment.schema';
import { Model } from 'mongoose';
import { BlogService } from 'src/blog/blog.service';
import { NotFoundError } from 'rxjs';

@Injectable()
export class CommentService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
    private blogService: BlogService,
  ) {}

  async create(dto: CommentDto, userId: string, blogId: string) {
    // blogId geçerli mi
    const blog = await this.blogService.findOne(blogId);

    // blog bulunduysa yorum oluştur
    return await this.commentModel.create({
      ...dto,
      user: userId,
      blog: blogId,
    });
  }

  async findAll(blogId: string, page: number = 1, limit: number = 20) {
    const [comments, total] = await Promise.all([
      this.commentModel
        .find({ blog: blogId })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('user', 'username email'),
      this.commentModel.countDocuments({ blog: blogId }),
    ]);

    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      comments,
    };
  }

  async delete(blogId: string, commentId: string, userId: string) {
    // yorum bilgisini al
    const comment = await this.commentModel.findOne({
      _id: commentId,
      blog: blogId,
      user: userId,
    });

    // yorum bulunamadıysa hata fırlat
    if (!comment) {
      throw new NotFoundException('Yorum bulunamadı');
    }

    // yorum kullanıcıya ait değilse hata fırlat
    if (comment.user !== userId) {
      throw new UnauthorizedException(
        'Sadece yorumu yapan kullanıcı silebilir',
      );
    }

    // yorumu sil
    await this.commentModel.findByIdAndDelete(commentId);
  }
}
