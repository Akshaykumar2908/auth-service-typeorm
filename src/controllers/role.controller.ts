import { Body, Delete, Get, JsonController, Param, Patch, Post, Put, QueryParams } from 'routing-controllers';
import { Inject, Service } from 'typedi';
import { GetRoleQuery } from '../models/roles/get-role-query.dto';
import { RoleService } from './../services/role.service';

@JsonController('/roles')
@Service()
export class RoleController {
    constructor(
        @Inject(() => RoleService) private readonly roleService: RoleService,
    ) { }


    @Get()
    async list(@QueryParams() params: GetRoleQuery) {
        return this.roleService.findAllRoles(params);
    }

    @Post('/create')
    async create(@Body() roleInput: any) {
        return this.roleService.create(roleInput);
    }

    @Put('/update/:id')
    async update(@Param('id') id: string, @Body() roleInput: any) {
        return this.roleService.update(id, roleInput);
    }

    @Delete('/soft-delete/:id')
    async markSoftDelete(@Param('id') id: string) {
        return this.roleService.markSoftDelete(id);
    }

    @Delete('/soft-delete-multiple')
    async markSoftDeleteMultiple(@Body() ids: string[]) {
        return this.roleService.markSoftDeleteRoles(ids);
    }

    @Delete('/delete/:id')
    async delete(@Param('id') id: string) {
        return this.roleService.removeRole(id);
    }

    @Patch('/restore/:id')
    async restore(@Param('id') id: string) {
        return this.roleService.restoreRole(id);
    }

    @Patch('/restore-multiple')
    async restoreMultiple(@Body() ids: string[]) {
        return this.roleService.restoreRoles(ids);
    }
}
