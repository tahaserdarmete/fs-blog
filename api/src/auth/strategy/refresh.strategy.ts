import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'refresh') {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      // cookie'den tokenı al
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.refreshToken,
      ]),
      // tokenın secret keyini tanımla
      secretOrKey: configService.get('JWT_REFRESH_SECRET') as string,
      //   tokenin süresini dolduysa hata döndür
      ignoreExpiration: false,
    });
  }

  //   tokenin geçerli olduğunu kontrol eder
  // return edilen değer req.user içine atanır
  async validate(payload: any) {
    // payload'ın içindeki userId'ye sahip kullanıcının hesabı duruyor mu
    const user = await this.authService.findUserById(payload.userId);

    if (!user) {
      throw new UnauthorizedException('Kullanıcı hesabı artık mevcut değil');
    }

    // req.user'a atanacak veriyi belirle
    return user;
  }
}
