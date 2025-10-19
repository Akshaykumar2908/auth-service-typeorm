import debug from 'debug';
import { Inject, Service } from 'typedi';
import { DataSource, ILike, In, Repository } from 'typeorm';
import Role from '../entities/Role';
import { GetRoleQueryType } from '../models/roles/get-role-query.dto';
import { BadRequestError } from './../errors';
import { CreateRoleDto } from './../models/roles/create-role.dto';

const debugLog = debug('app:role-service');

@Service()
export class RoleService {
    private roleRepository: Repository<Role>;

    constructor(@Inject() dataSource: DataSource) {
        debugLog('RoleService created');
        this.roleRepository = dataSource.getRepository(Role);
    }

    async findAllRoles(params: GetRoleQueryType) {
        const { page: page = 1, limit = 10, withDeleted, search, status } = params;
        const offset = (page - 1) * limit;
        const [response, count] = await this.roleRepository.findAndCount({
            withDeleted,
            take: limit,
            skip: offset,
            where: {
                status: status ? In([status]) : undefined,
                ...(search && {
                    name: ILike(`%${search}%`),
                    description: ILike(`%${search}%`),
                }),
            },
        });

        const pagination = {
            totalRecords: count,
            page,
            totalPages: Math.ceil(count / limit),
            limit,
            nextPage: page < Math.ceil(count / limit) ? page + 1 : null,
            prevPage: page > 1 ? page - 1 : null,
        };
        return {
            roles: response,
            pagination,
        };
    }

    async findById(id: string) {
        return this.roleRepository.findOneBy({ id });
    }

    async findByName(name: string) {
        return this.roleRepository.findOneBy({ name });
    }

    async create(role: CreateRoleDto) {
        const existingRole = await this.findByName(role.name.toLowerCase());
        console.log('existingRole', existingRole);
        if (existingRole) {
            throw new BadRequestError(
                `Role with name ${role.name} already exists`
            );
        }
        const newRole = new Role();
        newRole.name = role.name;
        newRole.description = role.description;
        newRole.status = role.status || 'active';
        return this.roleRepository.insert(newRole);
    }

    async update(id: string, role: any) {
        const existingRole = await this.findByName(role.name);
        if (!existingRole) {
            throw new BadRequestError('Role not found');
        }
        if (existingRole && existingRole.id !== id) {
            throw new BadRequestError(
                `Role with name ${role.name} already exists`
            );
        }
        const updatedRole = await this.roleRepository.preload({ id, ...role });
        if (!updatedRole) {
            throw new BadRequestError('Role not found');
        }
        return this.roleRepository.update(id, updatedRole);
    }

    async markSoftDelete(id: string) {
        return this.roleRepository.softDelete({ id });
    }

    async markSoftDeleteRoles(ids: string[]) {
        return this.roleRepository.softDelete({
            id: In(ids),
        });
    }

    async removeRole(id: string) {
        return this.roleRepository.delete({ id });
    }

    async removeRoles(ids: string[]) {
        return this.roleRepository.delete({
            id: In(ids),
        });
    }

    async restoreRole(id: string) {
        return this.roleRepository.restore({ id });
    }

    async restoreRoles(ids: string[]) {
        return this.roleRepository.restore({
            id: In(ids),
        });
    }
}
