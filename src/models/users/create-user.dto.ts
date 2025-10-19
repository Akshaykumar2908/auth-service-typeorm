import { Expose } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import Role from '../../entities/Role';

export class CreateUserDto {
    @IsNotEmpty()
    @IsString()
    @Expose()
    username!: string;

    @IsEmail()
    @IsNotEmpty()
    @Expose()
    email!: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(6, { message: 'Password must be at least 6 characters long' })
    @Expose()
    password!: string;

    @Expose()
    @IsNotEmpty()
    @IsString()
    name!: string;

    @IsOptional()
    role?: Role | null;
}
