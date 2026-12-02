import type{ Request, Response, NextFunction} from "express";
import jwt from "jsonwebtoken";
import jwtConfig from "../config/jwt.config.js";
import apiError from "../utils/apiError.js";

interface JwtPayload{
    userId: string;
}

const verifyJWT = (
    req: Request,
    res: Response,
    next: NextFunction
): void =>{
    const authHeader = req.headers.authorization;

    if(!authHeader || !authHeader.startsWith("Bearer ")){
        throw new apiError(401, "Access token is required");
    }

    const token = authHeader.split(" ")[1];

    if(!token){
        throw new apiError(401, "Access token is required")
    }

    try {
        const decodedToken = jwt.verify(
            token,
            jwtConfig.accessTokenSecret
        ) as JwtPayload

        req.userId = decodedToken.userId;
        next();

    } catch (error) {
        throw new apiError(401, "Invalid or expired access token")
    }
};

export default verifyJWT;