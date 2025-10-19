import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import Role from './Role';

@Entity()
class Permission {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    resource!: string;

    @Column()
    action!: string;

    @Column('jsonb', { nullable: true })
    attributes?: string[] | null;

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

    @ManyToOne(() => Role, (role) => role.permissions, { onDelete: 'CASCADE' })
    role!: Role;
}

export default Permission;
