import { CreateBlogDto } from './create-blog.dto';
import { PartialType } from '@nestjs/mapped-types';

// create blog dto'daki tüm özellikleri miras aldık ve partialType ile opsiyonel yaptık
export class UpdateBlogDto extends PartialType(CreateBlogDto) {}
