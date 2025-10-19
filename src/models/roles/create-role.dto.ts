import { Expose } from "class-transformer";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateRoleDto {
    constructor() { }

    @IsNotEmpty()
    @IsString()
    @Expose()
    name!: string

    @IsOptional()
    @IsString()
    @Expose()
    description?: string

    @IsOptional()
    @IsString()
    @Expose()
    status?: 'active' | 'inactive'
}
