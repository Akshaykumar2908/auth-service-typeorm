import { Type } from "class-transformer";
import { IsBoolean, IsIn, IsInt, IsOptional, IsString } from "class-validator";

export class GetRoleQuery {
    constructor() { }

    @IsOptional()
    @IsString()
    @IsIn(['active', 'inactive', 'moderator'], {
        message: 'role must be one of the following: admin, user, moderator',
    })
    status?: 'active' | 'inactive'

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    limit?: number;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    page?: number

    @IsOptional()
    @IsString()
    search?: string

    @IsOptional()
    @IsString()
    sort?: string

    @IsOptional()
    @IsString()
    populate?: string

    @IsOptional()
    @IsString()
    select?: string

    @IsOptional()
    @IsString()
    exclude?: string

    @IsOptional()
    @IsBoolean()
    @Type(() => Boolean)
    withDeleted?: boolean
}

export type GetRoleQueryType = InstanceType<typeof GetRoleQuery>;
