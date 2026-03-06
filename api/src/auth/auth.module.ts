import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, userSchema } from './schemas/user.schema';
import { JwtModule } from '@nestjs/jwt';
import { JwtAccessStrategy } from './strategy/access.strategy';
import { JwtRefreshStrategy } from './strategy/refresh.strategy';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [
    // user modelini module tanıttık
    MongooseModule.forFeature([{ name: User.name, schema: userSchema }]),
    // JwtModule'i global olarak kullanmak için import ettik
    JwtModule.register({
      global: true,
    }),
    PassportModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAccessStrategy, JwtRefreshStrategy],
})
export class AuthModule {}
