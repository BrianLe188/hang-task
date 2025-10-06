import {
  BadRequestException,
  Body,
  Controller,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiResponse } from 'src/common/api-response';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/modules/user/user.service';
import { OAuthSignInDto, SignInDto, SignUpDto } from './dtos/sign-in.dto';
import { randomUUID } from 'crypto';
import { comparePassword, hashPassword } from 'src/common/hash';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) {}

  @Post('sign-up')
  async signUp(@Body() body: SignUpDto) {
    const { email, password, name } = body;

    let user = await this.userService.user({ email });

    if (user) throw new BadRequestException('User already existing.');

    const hashedPassword = await hashPassword(password);

    user = await this.userService.createUser({
      email,
      password: hashedPassword,
      name,
    });

    return new ApiResponse(user, 201);
  }

  @Post('sign-in')
  async signIn(@Body() body: SignInDto) {
    const { email, password } = body;

    const user = await this.userService.user({ email });

    if (!user) throw new BadRequestException('User not found.');

    const { password: hash } = user;

    const isMatchPassword = await comparePassword(password, hash);

    if (!isMatchPassword) throw new BadRequestException('User not found.');

    const accessToken = await this.jwtService.signAsync({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    return new ApiResponse({ user, accessToken }, 200);
  }

  @Post(':oauth/sign-in')
  async oAuthSignIn(
    @Param('oauth') oauth: string,
    @Body() body: OAuthSignInDto,
  ) {
    const { email, name, picture, phone } = body;

    let user = await this.userService.user({ email });

    if (user) return new ApiResponse(user, 200);

    if (oauth === 'google') {
      const randomPassword = randomUUID();

      const hashedPassword = await hashPassword(randomPassword);

      user = await this.userService.createUser({
        email,
        name,
        picture,
        phone,
        password: hashedPassword,
      });
    }

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const accessToken = await this.jwtService.signAsync({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    return new ApiResponse({ user, accessToken }, 201);
  }
}
