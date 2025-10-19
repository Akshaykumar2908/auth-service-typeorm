import { AccessControl } from 'accesscontrol';
import { AppDataSource } from '../config/data-source';
import Permission from '../entities/Permission';

export const loadPermissions = async () => {
    const permissionRepository = AppDataSource.getRepository(Permission);
    const permissions = await permissionRepository.find({
        relations: ['role'],
    });

    const grantsObject = permissions.reduce(
        (grants: { [key: string]: any }, perm) => {
            const roleName = perm.role.name;
            if (!grants[roleName]) {
                grants[roleName] = {};
            }
            if (!grants[roleName][perm.resource]) {
                grants[roleName][perm.resource] = {};
            }
            grants[roleName][perm.resource][perm.action] = perm.attributes || [
                '*',
            ];
            return grants;
        },
        {}
    );

    return new AccessControl(grantsObject);
};
