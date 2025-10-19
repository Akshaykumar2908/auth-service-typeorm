import {
    Column,
    CreateDateColumn,
    Entity,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import User from './User';

@Entity()
class Session {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    userId!: string;

    @Column()
    token!: string;

    @Column()
    expiresAt!: Date;

    @Column()
    userAgent!: string;

    @Column()
    ipAddress!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    isExpired(): boolean {
        return this.expiresAt < new Date();
    }

    @ManyToOne(() => User, (user) => user.sessions)
    user!: User;
}

export default Session;
