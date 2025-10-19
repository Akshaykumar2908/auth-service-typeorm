import * as bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {
    BeforeInsert,
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinTable,
    ManyToMany,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import Role from './Role';
import Session from './Session';

@Entity()
class User {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    name!: string;

    @Column({ unique: true })
    username!: string;

    @Column({ unique: true })
    email!: string;

    @Column({ select: false })
    password!: string;

    @Column({ default: 'active' })
    status!: 'active' | 'inactive';

    @Column({ type: 'varchar', nullable: true })
    passwordResetToken?: string | null;

    @Column({ type: 'timestamp', nullable: true })
    passwordResetTokenExpiresAt?: Date | null;

    @Column({ type: 'varchar', nullable: true })
    emailVerificationToken?: string | null;

    @Column({ type: 'timestamp', nullable: true })
    emailVerifiedAt!: Date;

    @Column({ type: 'timestamp', nullable: true })
    emailVerificationTokenExpiresAt?: Date | null;

    @Column()
    emailVerified!: boolean;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @DeleteDateColumn({ type: 'timestamp', nullable: true })
    deletedAt?: Date | null;

    @ManyToMany(() => Role, (role) => role.users)
    @JoinTable()
    roles?: Role[];

    @OneToMany(() => Session, (session) => session.user)
    sessions?: Session[];

    isDeleted(): boolean {
        return this.deletedAt !== null;
    }

    isAccountVerified(): boolean {
        return this.emailVerified;
    }

    async comparePassword(password: string): Promise<boolean> {
        console.log('password', password)
        console.log('this.password', this.password)
        return bcrypt.compare(password, this.password);
    }

    async generateAccessToken(rememberMe: boolean = false) {
        const payload = { userId: this.id, email: this.email };
        const secret = process.env.ACCESS_TOKEN_SECRET as string;
        const options = { expiresIn: rememberMe ? '7d' : '1h' };

        return jwt.sign(payload, secret, options);
    }

    async generateRefreshToken() {
        const payload = { userId: this.id, email: this.email };
        const secret = process.env.REFRESH_TOKEN_SECRET as string;
        const options = { expiresIn: '30d' };

        return jwt.sign(payload, secret, options);
    }

    generateRandomToken() {
        return (
            Math.random().toString(36).substring(2, 15) +
            Math.random().toString(36).substring(2, 15)
        );
    }

    generateEmailVerificationToken() {
        return (
            Math.random().toString(36).substring(2, 15) +
            Math.random().toString(36).substring(2, 15)
        );
    }

    isPasswordResetTokenValid(token: string) {
        return (
            token === this.passwordResetToken &&
            new Date() < (this.passwordResetTokenExpiresAt as Date)
        );
    }

    @BeforeInsert()
    async setPassword() {
        const salt = await bcrypt.genSalt();
        this.password = await bcrypt.hash(this.password, salt);
    }
}
export default User;
