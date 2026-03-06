import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { RegisterDTO } from './dto/register.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { Model } from 'mongoose';
import { LoginDTO } from './dto/login.dto';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  // user modelini inject et
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  //   token oluşturma
  async generateTokens(user: UserDocument) {
    // token verisini belirle
    const payload = { userId: user.id, username: user.username };

    // token oluştur
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_ACCESS_SECRET'),
      expiresIn: this.configService.get('JWT_ACCESS_EXPIRES'),
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES'),
    });

    return { accessToken, refreshToken };
  }

  // kullanıcı kaydı
  async register(dto: RegisterDTO) {
    const newUser = await this.userModel.create(dto);

    return newUser;
  }

  // kullanıcı girişi
  async login(dto: LoginDTO) {
    // kullanıcı var mı
    const user = await this.userModel.findOne({ username: dto.username });

    // kullanıcı yoksa hata fırlat
    if (!user) {
      throw new UnauthorizedException('Giriş bilgileri hatalı');
    }

    // şifre doğru mu
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    // şifre hatalıysa hata fırlat
    if (!isPasswordValid) {
      throw new UnauthorizedException('Giriş bilgileri hatalı');
    }

    // tokenları oluştur
    const { accessToken, refreshToken } = await this.generateTokens(user);

    // tokenları döndür
    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  //   kullanıcıya eriş
  async findUserById(userId: string) {
    return await this.userModel.findById(userId);
  }
}
