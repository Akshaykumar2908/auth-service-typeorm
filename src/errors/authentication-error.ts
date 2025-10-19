import { StatusCodes } from 'http-status-codes';
import { CustomError } from "./custom-error";

export class AuthenticationError extends CustomError {
    constructor(message: string) {
        super(StatusCodes.UNAUTHORIZED, message);
        Object.setPrototypeOf(this, AuthenticationError.prototype);
    }
}
