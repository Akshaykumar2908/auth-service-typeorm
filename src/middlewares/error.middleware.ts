import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ExpressErrorMiddlewareInterface, Middleware } from 'routing-controllers';
import { Service } from 'typedi';
import { CustomError } from '../errors';

@Middleware({ type: 'after' })
@Service()
export class ErrorMiddleware implements ExpressErrorMiddlewareInterface {
    error(
        error: Error,
        req: Request,
        res: Response,
        next: NextFunction
    ): any {
        if (error instanceof CustomError) {
            return res.status(error.status).json({ message: error.message });
        }

        if (res.headersSent) {
            return next(error);
        }
        console.error(error);
        return res
            .status(StatusCodes.INTERNAL_SERVER_ERROR)
            .json({ message: 'Server error. Please try again later.' });
    }
}
