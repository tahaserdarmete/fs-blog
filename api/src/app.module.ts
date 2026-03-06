import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { BlogModule } from './blog/blog.module';
import { CommentModule } from './comment/comment.module';

@Module({
  imports: [
    // dotenv kurulumu
    ConfigModule.forRoot({ isGlobal: true }),

    // mongodb bağlantısı
    MongooseModule.forRoot(
      process.env.MONGO_URI || 'mongodb://localhost/blogdb',
    ),

    AuthModule,

    BlogModule,

    CommentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
