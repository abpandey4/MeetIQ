import dotenv from "dotenv";
import type { SignOptions } from "jsonwebtoken";

dotenv.config();

const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;

const accessTokenExpiry = process.env.ACCESS_TOKEN_EXPIRY as SignOptions["expiresIn"]
const refreshTokenExpiry = process.env.REFRESH_TOKEN_EXPIRY as SignOptions["expiresIn"]

if(!accessTokenSecret){
    throw new Error("ACCESS_TOKEN_SECRET is not defined");
}

if(!refreshTokenSecret){
    throw new Error("REFRESH_TOKEN_SECRET is not defined");
}

if(!accessTokenExpiry){
    throw new Error("ACCESS_TOKEN_EXPIRY is not defined")
};

if(!refreshTokenExpiry){
    throw new Error("REFRESH_TOKEN_EXPIRY is not defined")
};

const jwtConfig = {
    accessTokenSecret,
    refreshTokenSecret,
    accessTokenExpiry,
    refreshTokenExpiry
};

export default jwtConfig;
