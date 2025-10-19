import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { Body, Get, HttpCode, JsonController, Post, QueryParam, Req, Res } from 'routing-controllers';
import { Inject, Service } from 'typedi';
import { BadRequestError } from '../errors';
import { CreateUserDto } from '../models/users/create-user.dto';
import { EmailService } from '../services/email.service';
import { LoginUserDto } from './../models/users/login-user.dto';
import { RoleService } from './../services/role.service';
import { SessionService } from './../services/session.service';
import { UserService } from './../services/user.service';

@JsonController("/auth")
@Service()
export class AuthController {
    constructor(
        @Inject(() => UserService) private readonly userService: UserService,
        @Inject(() => RoleService) private readonly roleService: RoleService,
        @Inject(() => SessionService) private readonly sessionService: SessionService,
        @Inject(() => EmailService) private readonly emailService: EmailService,
    ) { }

    @Post('/login')
    @HttpCode(StatusCodes.OK)
    async login(@Body() loginInput: LoginUserDto, @Req() req: Request, @Res() res: Response) {
        const { email, password, rememberMe } = loginInput;
        const user = await this.userService.findByEmail(email, true);
        if (!user) {
            throw new BadRequestError('Invalid email or password');
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            throw new BadRequestError('Invalid email or password');
        }

        const accessToken = await user.generateAccessToken(rememberMe);
        const refreshToken = await user.generateRefreshToken();

        const session = {
            userId: user.id,
            token: refreshToken,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            userAgent: req.headers['user-agent'],
            ipAddress: req.ip,
        };
        const sessionData = await this.sessionService.createSession(session);

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            expires: new Date(Date.now() + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 1 * 60 * 60 * 1000)),
        });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        });

        return { message: 'Login successful', userData: user, sessionData };
    }

    @Post('/register')
    @HttpCode(StatusCodes.CREATED)
    async register(@Body() userInput: CreateUserDto) {
        const { name, username, email, password } = userInput;

        const existingUser = await this.userService.findByEmail(email, true);
        if (existingUser) {
            throw new BadRequestError('Email already in use');
        }

        const role = await this.roleService.findByName('user');

        const user = await this.userService.createUser({ name, username, email, password, role });
        return { message: 'User registered successfully.', user };
    }

    @Get('/verify-email')
    @HttpCode(StatusCodes.OK)
    async verifyEmail(@QueryParam('token') token: string) {
        if (!token) {
            throw new BadRequestError('Verification token is required');
        }

        const user = await this.userService.findByEmailVerificationToken(token as string);

        if (!user) {
            throw new BadRequestError('Invalid or expired verification token');
        }

        user.emailVerified = true;
        user.emailVerificationToken = null;
        user.emailVerificationTokenExpiresAt = null;
        user.emailVerifiedAt = new Date();
        await this.userService.updateUser(user);

        return { message: 'Email verified successfully' };
    }

    @Post('/forgot-password')
    @HttpCode(StatusCodes.OK)
    async forgotPassword(req: Request) {
        const { email } = req.body;

        const user = await this.userService.findByEmail(email);
        if (!user) {
            throw new BadRequestError('Email not found');
        }

        const resetToken = user.generateRandomToken();
        await this.userService.updateUser(user);
        await this.emailService.sendPasswordResetEmail(email, resetToken);

        return { message: 'Password reset email sent' };
    }

    @Post('/reset-password')
    @HttpCode(StatusCodes.OK)
    async resetPassword(req: Request): Promise<any> {
        const { token, newPassword } = req.body;

        if (!token) {
            throw new BadRequestError('Reset token is required');
        }

        const user = await this.userService.findByEmailVerificationToken(token as string);

        if (!user || !user.isPasswordResetTokenValid(token)) {
            throw new BadRequestError('Invalid or expired reset token');
        }

        user.password = newPassword;
        user.passwordResetToken = null;
        user.passwordResetTokenExpiresAt = null;
        await this.userService.updateUser(user);

        return { message: 'Password reset successfully' };
    }

    @Post('/resend-email-verification')
    @HttpCode(StatusCodes.OK)
    async resendEmailVerification(req: Request, res: Response): Promise<any> {
        const { email } = req.body;

        const user = await this.userService.findByEmail(email);
        if (!user) {
            throw new BadRequestError('Email not found');
        }

        if (user.emailVerified) {
            throw new BadRequestError('Email already verified');
        }

        const verificationToken = user.generateRandomToken();
        const verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        user.emailVerificationToken = verificationToken;
        user.emailVerificationTokenExpiresAt = verificationTokenExpiresAt;
        await this.userService.updateUser(user);
        await this.emailService.sendVerificationEmail(email, verificationToken);

        return { message: 'Verification email resent' };
    }


    @Post('/refresh-token')
    @HttpCode(StatusCodes.OK)
    async refreshToken(@Req() req: Request, @Res() res: Response) {
        const { refreshToken } = req.cookies;

        if (!refreshToken) {
            throw new BadRequestError('Refresh token is required');
        }

        const sessionData = await this.sessionService.findSessionByToken(refreshToken);
        if (!sessionData) {
            throw new BadRequestError('Invalid refresh token');
        }

        const user = await this.userService.findById(sessionData.userId);

        if (!user) {
            throw new BadRequestError('User not found');
        }

        const accessToken = await user.generateAccessToken();
        const newRefreshToken = await user.generateRefreshToken();

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
        });

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
        });

        return { accessToken };
    }

    @Post('/logout')
    @HttpCode(StatusCodes.OK)
    async logout(@Req() req: Request, @Res() res: Response) {
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken');

        await this.sessionService.removeSession(req.user?.id as string);

        req.session.destroy((err) => {
            if (err) {
                console.error('Error destroying session:', err);
            }
        });

        return { message: 'Logout successful' };
    }
}
