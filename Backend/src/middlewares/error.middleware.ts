import type { NextFunction, Request, Response} from "express";
import apiError from "../utils/apiError.js";

const errorMiddleware = (
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void =>{
    if(error instanceof apiError){
        res
        .status(error.statusCode)
        .json({
            success: false,
            message: error.message,
            errors: error.errors
        });

        return;
    }

    console.error("Unhandled error:", error);

    res.status(500)
    .json({
        success: false,
        message: "Internal Server Error"
    });
};

export default errorMiddleware;