import { StatusCodes } from "http-status-codes";
import { CustomError } from './custom-error';

export class ForbiddenError extends CustomError {
    constructor(message: string) {
        super(StatusCodes.BAD_REQUEST, message);
        Object.setPrototypeOf(this, ForbiddenError.prototype);
    }
}
