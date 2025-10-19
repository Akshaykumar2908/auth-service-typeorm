import debug from 'debug';
import { Inject, Service } from 'typedi';
import { Brackets, DataSource, In, Repository } from 'typeorm';
import User from '../entities/User';
import { CreateUserDto } from '../models/users/create-user.dto';

const debugLog = debug('app:user-service');

@Service()
export class UserService {
    private userRepository: Repository<User>;

    constructor(@Inject() dataSource: DataSource) {
        debugLog('UserService created');
        this.userRepository = dataSource.getRepository(User);
    }

    async findAll(params: any) {
        const { limit = 10, page = 1, select, exclude } = params;
        const options = {
            take: limit,
            skip: (page - 1) * limit,
            includes: select ? select.split(',') : [],
            excludes: exclude ? exclude.split(',') : [],
            sort: params.sort,
            status: params.status,
            roles: params.roles ? params.roles.split(',') : [],
            search: params.search ? params.search.trim() : null,
            populates: params.populate ? params.populate.split(',') : [],
        };

        console.log('options', options)

        const query = this.userRepository.createQueryBuilder('user');

        if (options.roles.length) {
            query
                .innerJoin('user.roles', 'role')
                .andWhere('role.name IN (:...roles)', { roles: options.roles });
        }

        if (options.search) {
            query.andWhere(
                new Brackets(qb => {
                    qb.where('user.name ILIKE :search', { search: `%${options.search}%` })
                        .orWhere('user.username ILIKE :search', { search: `%${options.search}%` })
                        .orWhere('user.email ILIKE :search', { search: `%${options.search}%` });
                })
            );
        }

        if (options.includes.length) {
            query.select(options.includes.map((field: string) => `user.${field}`));
        }/*  else {
            query.select(['user.id', 'user.name', 'user.username', 'user.email', 'user.createdAt']);
        } */

        if (options.populates && options.populates.includes('roles')) {
            query.leftJoinAndSelect('user.roles', 'role');
            // query.addSelect(['role.id', 'role.name']);
        }

        if (options.includes && options.populates.includes('sessions')) {
            query.leftJoinAndSelect('user.sessions', 'session');
        }

        // TODO: need to change logic of this in order to exclude fields from query
        // if (options.excludes) {
        //     for (const field of options.excludes) {
        //         query.addSelect(`user.${field}`);
        //     }
        // }

        if (options.sort) {
            const sortFields = options.sort.split(',');

            sortFields.forEach((sortField: string) => {
                const [field, direction] = sortField.split(':');
                const validDirection = direction && direction.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
                query.addOrderBy(`user.${field}`, validDirection);
            });
        }/*  else {
            query.addOrderBy('user.createdAt', 'ASC');
        } */

        if (options.status && options.status !== 'any') {
            query.andWhere('user.status = :status', { status: options.status });
        }

        if (options.take !== null && options.skip !== null) {
            query.take(options.take).skip(options.skip);
        }

        const [users, total] = await query.getManyAndCount();

        return {
            users,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            }
        };
    }

    async findByEmail(email: string, withPassword: boolean = false) {
        return this.userRepository.findOne({ where: { email }, select: withPassword ? ['id', 'email', 'password'] : ['id', 'email'] });
    }

    async findByUsername(username: string) {
        return this.userRepository.findOneBy({ username });
    }

    async findById(id: string, options: any = {}) {
        const allFields = ['id', 'username', 'name', 'email', 'password', 'createdAt'];

        const includeFields = options.include ? options.include.split(',') : [];
        const excludeFields = options.exclude ? options.exclude.split(',') : [];

        let selectFields: string[] = [];

        if (includeFields.length > 0) {
            selectFields = includeFields;
        } else {
            selectFields = allFields;
        }

        selectFields = selectFields.filter(field => !excludeFields.includes(field));
        return this.userRepository.findOneBy({ id });
    }

    async findByEmailVerificationToken(emailVerificationToken: string) {
        return this.userRepository.findOneBy({ emailVerificationToken });
    }

    async findByResetPasswordToken(passwordResetToken: string) {
        return this.userRepository.findOneBy({ passwordResetToken });
    }

    async createUser({
        name,
        username,
        email,
        password,
        role,
    }: CreateUserDto) {
        const newUser = new User();
        newUser.name = name;
        newUser.email = email;
        newUser.username = username;
        newUser.password = password;
        newUser.roles = role ? [role] : [];
        newUser.emailVerificationToken = newUser.generateRandomToken();
        newUser.emailVerified = false;
        newUser.emailVerificationTokenExpiresAt = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        );
        return this.userRepository.save(newUser);
    }

    async updateUser(user: User) {
        return this.userRepository.save(user);
    };

    async markSoftDeleteUser(id: string) {
        return this.userRepository.softDelete({ id });
    };

    async removeUser(id: string) {
        return this.userRepository.delete({ id });
    };

    async restoreUser(id: string) {
        return this.userRepository.restore({ id });
    };

    async restoreUsers(ids: string[]) {
        return this.userRepository.restore({
            id: In(ids),
        });
    }

    async updatePassword(user: User, password: string) {
        user.password = password;
        return this.userRepository.save(user);
    }

    async userCountByRole(roleId: string) {
        return this.userRepository.count({ where: { roles: { id: roleId } } });
    }
}
