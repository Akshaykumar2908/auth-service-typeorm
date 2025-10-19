import debug from "debug";
import { Inject, Service } from "typedi";
import { DataSource, Repository } from "typeorm";
import Permission from "../entities/Permission";

const debugLog = debug('app:user-service');

@Service()
export class PermissionService {
    private permissionRepository: Repository<Permission>;

    constructor(@Inject() dataSource: DataSource) {
        debugLog('PermissionService created');
        this.permissionRepository = dataSource.getRepository(Permission);
    }

    findAll() {
        return this.permissionRepository.find();
    }

    findAllWithDeleted() {
        return this.permissionRepository.find({ withDeleted: true });
    }

    findById(id: string) {
        return this.permissionRepository.findOneBy({ id });
    }

    findByRole(roleId: string) {
        return this.permissionRepository.find({
            where: { role: { id: roleId } },
        });
    }

    findByResourceName(resource: string) {
        return this.permissionRepository.findOneBy({ resource });
    }

    create() {

    }

    update() {

    }

    delete() {

    }

    softDelete() {

    }
}
