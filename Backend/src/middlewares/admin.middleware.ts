import type { Request, Response, NextFunction } from "express";
import apiError from "../utils/apiError.js";
import apiResponse from "../utils/apiResponse.js";
import User from "../models/user.model.js";

const requireAdmin = async(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {

    const user = await User.findById(req.userId);

    if(!user){
        throw new apiError(401, "User not found");
    }

    if(user.role !== "admin"){
        throw new apiError(403, "Admin access Required");
    }

    next();

}

export default requireAdmin;