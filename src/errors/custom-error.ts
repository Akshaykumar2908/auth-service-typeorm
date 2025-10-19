export class CustomError extends Error {
    constructor(
        public status: number,
        message: string,
    ) {
        super(message);
        Object.setPrototypeOf(this, CustomError.prototype);
    }
}
