import {
    BeforeInsert,
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    ManyToMany,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import Permission from './Permission';
import User from './User';

@Entity()
class Role {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ unique: true })
    name!: string;

    @Column({ nullable: true })
    description?: string;

    @Column({ default: false })
    isDefault!: boolean;

    @Column({ default: 'active' })
    status!: 'active' | 'inactive';

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @DeleteDateColumn({ nullable: true })
    deletedAt?: Date | null;

    isDeleted(): boolean {
        return this.deletedAt !== null;
    }

    @OneToMany(() => Permission, (permission) => permission.role)
    permissions?: Permission[];

    @ManyToMany(() => User, (user) => user.roles)
    users?: User[];

    @BeforeInsert()
    async setNameToLowercase() {
        this.name = this.name.toLowerCase();
    }
}

export default Role;
