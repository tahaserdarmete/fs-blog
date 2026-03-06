import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'access') {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      // cookie'den tokenı al
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.accessToken,
      ]),
      // tokenın secret keyini tanımla
      secretOrKey: configService.get('JWT_ACCESS_SECRET') as string,
      //   tokenin süresini dolduysa hata döndür
      ignoreExpiration: true,
    });
  }

  //   tokenin geçerli olduğunu kontrol eder
  // return edilen değer req.user içine atanır
  async validate(payload: any) {
    // şuanın tarihini alıyor
    const currentTime = Math.floor(Date.now() / 1000);

    // tokenin süresi dolduysa hata döndür
    if (payload.exp && payload.exp < currentTime) {
      throw new UnauthorizedException({
        message: 'Tokenin süresi doldu',
        code: 'TOKEN_EXPIRED',
      });
    }
    // payload'ın içindeki userId'ye sahip kullanıcının hesabı duruyor mu
    const user = await this.authService.findUserById(payload.userId);

    if (!user) {
      throw new UnauthorizedException('Kullanıcı hesabı artık mevcut değil');
    }

    // req.user'a atanacak veriyi belirle
    return user;
  }
}
