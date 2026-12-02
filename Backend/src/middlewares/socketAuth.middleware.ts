import type{ Socket } from "socket.io";
import jwt from "jsonwebtoken";
import jwtConfig from "../config/jwt.config.js";


interface JwtPayload{
    userId?: string;
}

interface AuthenticatedSocket extends Socket{
    userId?: string;
}

const socketAuthMiddleware = (
    socket: AuthenticatedSocket,
    next: (error?: Error) => void
): void=>{
    try {
        
        const token = socket.handshake.auth?.token;         // geting acces token sent by client

        if(typeof token !== "string" || !token){
            return next(new Error("Access token is required"))
        }

        const decodedToken = jwt.verify(
            token,
            jwtConfig.accessTokenSecret
        )as JwtPayload;

        if(typeof decodedToken.userId !== "string" || !decodedToken.userId){
            return next(new Error("Invalid access token payload"));
        }

        socket.userId = decodedToken.userId;       // atach the authenticated user id to socket
        socket.data.userId = socket.userId
        
        next();

    } catch (error) {
        next(new Error("Invalid or expired access token"));
    }
};

export default socketAuthMiddleware;