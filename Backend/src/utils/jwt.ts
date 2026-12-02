import jwt from "jsonwebtoken";
import jwtConfig from "../config/jwt.config.js";

const generateAccessToken = (userId: string): string =>{
    return jwt.sign(
        { userId },
        jwtConfig.accessTokenSecret,
        {expiresIn: jwtConfig.accessTokenExpiry}
    );
};

const generateRefreshToken = (userId: string): string=>{
    return jwt.sign(                                       
        { userId },
        jwtConfig.refreshTokenSecret,
        { expiresIn: jwtConfig.refreshTokenExpiry}
    )
};

export {
    generateAccessToken,
    generateRefreshToken
}