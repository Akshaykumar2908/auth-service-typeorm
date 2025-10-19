import nodemailer from 'nodemailer';
import { Service } from 'typedi';

type EmailOptions = {
    to: string;
    subject: string;
    text?: string;
    html?: string;
};

@Service()
export class EmailService {
    private transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || '587', 10),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    async sendMail(emailOptions: EmailOptions) {
        const { to, subject, text, html } = emailOptions;
        const mailOptions = {
            from: '"Akshaykumar Prajapati" <akshaykumarace@outlook.com>',
            to,
            subject,
            text,
            html,
        };

        try {
            const info = await this.transporter.sendMail(mailOptions);
            console.log('Message sent: %s', info.messageId);
            return info;
        } catch (error) {
            console.error('Error sending email: %s', error);
            throw error;
        }
    }

    async sendWelcomeEmail(to: string) {
        const subject = 'Welcome to our platform!';
        const html =
            '<p>Welcome to our platform! We are excited to have you on board.</p>';

        return this.sendMail({ to, subject, html });
    }

    async sendPasswordResetEmail(to: string, token: string) {
        const subject = 'Password Reset';
        const html = `<p>Please click on the link below to reset your password:</p><p><a href="${process.env.CLIENT_URL}/api/auth/reset-password/${token}">Reset Password</a></p>`;

        return this.sendMail({ to, subject, html });
    }

    async sendVerificationEmail(to: string, token: string) {
        const subject = 'Email Verification';
        const html = `<p>Please click on the link below to verify your email address:</p><p><a href="${process.env.CLIENT_URL}/api/auth/verify-email?token=${token}">Verify Email</a></p>`;

        return this.sendMail({ to, subject, html });
    }
}
