import { StatusCodes } from "http-status-codes";
import { Get, HttpCode, JsonController, Param, Post, QueryParams } from "routing-controllers";
import { Inject, Service } from "typedi";
import { UserService } from "../services/user.service";

@JsonController('/users')
@Service()
export class UserController {
    constructor(
        @Inject(() => UserService) private readonly userService: UserService,
    ) { }

    @Get()
    @HttpCode(StatusCodes.OK)
    async findAll(@QueryParams() query: any) {
        console.log('query', query)
        const { users, pagination } = await this.userService.findAll(query);
        return {
            users,
            pagination
        }
    }

    @Get('/:id')
    async find(@Param('id') id: string) {
        return this.userService.findById(id)
    }

    @Post('/create')
    async create() { }

    // @Post('/:id/update')
    // async update() { }

    // @Get('/:id')
    // async findById(id: string) {
    //     const user = await this.userService.findById(id);
    //     return user;
    // }
}
