import type { Request, Response} from "express";
import User from "../models/user.model.js";
import apiError from "../utils/apiError.js";
import apiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt.js";
import jwtConfig from "../config/jwt.config.js";
import jwt from "jsonwebtoken";
import Meeting from "../models/meeting.model.js";

const adminLogin = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> => {
    const { email, password } = req.body;

    if(!email || !password){
        throw new apiError(400, "Email and password are required");
    }

    const user = await User.findOne({ email });

    if(!user){
        throw new apiError(401, "Invalid email or password")
    }

    if(user.role !== "admin"){
        throw new apiError(403, "Admin access required")
    }

    if(user.status === "blocked"){
        throw new apiError(403, "Admin account is blocked")
    }

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    user.refreshToken = refreshToken;
    user.lastloginAt = new Date();

    await user.save();

    res
     .status(200)
     .cookie("refreshToken", refreshToken,{
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
     })
     .json(
        new apiResponse(
            200,
            {
                admin:{
                    id: user._id,
                    name: user.name,
                    email:user.email,
                    role: user.role,
                    status: user.status
                },
                accessToken
            },
            "Admin Login Successfully"
        ))
});

const getAdminDashboard = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> => {

    const totalUsers = await User.countDocuments();

    const activeUser = await User.countDocuments({
        status: "active"
    });

    const blockedUsers = await User.countDocuments({
        status: "blocked"
    });

    const totalAdmin = await User.countDocuments({
        role: "admin"
    });

    const dashboardData = {
        totalUsers,
        activeUser,
        blockedUsers,
        totalAdmin
    }

    res
     .status(200)
     .json(new apiResponse(200, dashboardData, "Admin dashboard statistics fetched successfully"));
});

const getAllUsers = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{

    const users = await User.find()
      .select("-passwordHash -refreshToken");

    if(!users){
        throw new apiError(404, "No User found");
    }
    res
     .status(200)
     .json(new apiResponse(200, users, "Users fetched Successfully"));
});

const getUserById = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{

    const { userId } = req.params;

    const user = await User.findById(userId)
      .select("-passwordHash -refreshToken");

    if(!user){
        throw new apiError(404, "User not found");
    }

    res
      .status(200)
      .json(new apiResponse(200, user, "User fetched successfully"));
});

const updateUserStatus = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{

    const{ userId } = req.params;
    const{ status } = req.body;

    if(!status || !["active", "blocked"].includes(status)){
        throw new apiError(400, "Status must be eother active or blocked");
    }

    const user = await User.findById(userId);

    if(!user){
        throw new apiError(404, "User not found");
    }

    user.status = status;

    await user.save();

    const responseData = {
        id: user._id,
        name: user.name,
        email:user.email,
        role: user.role,
        status: user.status,
        avatar: user.avatar
    };

    res
     .status(200)
     .json(new apiResponse(200, responseData, "User status updated successfully"));
});

const deleteUser = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{
    
    const { userId } = req.params;

    const user = await User.findById(userId);

    if(!user){
        throw new apiError(404, "User not found");
    }

    await User.findByIdAndDelete(userId);

    res
     .status(200)
     .json(new apiResponse(200, null, "User deleted successfully"));
});

const adminRefreshAccessToken = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken) {
      throw new apiError(401, "Refresh token is required");
    }

    try {
      const decodedToken = jwt.verify(
    
        incomingRefreshToken,
        jwtConfig.refreshTokenSecret
      ) as { userId: string };

      const user = await User.findById(decodedToken.userId);

      if (!user) {
        throw new apiError(401, "Invalid refresh token");
      }

      if(user.role !== "admin"){
        throw new apiError(403, "Admin access required");
      }

      if(user.status === "blocked"){
        throw new apiError(403, "Admin account is blocked");
      }

      if (incomingRefreshToken !== user.refreshToken) {
        throw new apiError(401,"Refresh token is expired or already used");
      }

      const accessToken = generateAccessToken(
        user._id.toString()
      );

      const refreshToken = generateRefreshToken(
        user._id.toString()
      );

      user.refreshToken = refreshToken;

      await user.save({
        validateBeforeSave: false,
      });

      res
      .status(200)
      .cookie("refreshToken", refreshToken,{
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
      })
      .json(new apiResponse(200,{accessToken},"Access token refreshed successfully"));

    }catch(error) {
      throw new apiError(401, error instanceof Error? error.message: "Invalid refresh token");
    }
});

const adminLogout = asyncHandler(async(req: Request, res: Response):Promise<void> =>{
    const user = await User.findById(req.userId);

    if(!user){
        throw new apiError(404, "Admin not found");
    }

    if(user.role !== "admin"){
        throw new apiError(403, "Admin access is required")
    }

    user.refreshToken = null;

    await user.save({
        validateBeforeSave: false
    });
    
    res
     .status(200)
     .clearCookie("refreshToken")
     .json(new apiResponse(200, null, "Logout Successfully"))

});

const updateUserRole = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{

    const{ userId } = req.params;
    const { role } = req.body;

    if(!role || !["user", "admin"].includes(role)){
        throw new apiError(400, "Role must be either user or admin");
    }

    const user = await User.findById(userId);

    if(!user){
        throw new apiError(404, "User not found");
    }

    user.role = role;
    await user.save();

    const responseData = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar: user.avatar
    };

    res
     .status(200)
     .json(new apiResponse(200, responseData, "User role updated successfully"))
});

const getAdminStatistics = asyncHandler(async(
    req: Request,
    res: Response
):Promise<void> =>{

    const totalUsers = await User.countDocuments();

    const activeUsers = await User.countDocuments({
        status: "active"
    });

    const totalMeetings = await Meeting.countDocuments();

    const statistics = {
        users:{
            total: totalUsers,
            active: activeUsers

        },
        meetings:{
            total: totalMeetings
        }
    };

    res
    .status(200)
    .json(new apiResponse(200, statistics, "Admin statistics fetched successfully"));
});

const getSystemMetrics = asyncHandler(async(
    req: Request,
    res: Response
):Promise<void> =>{
    const [
        totalUsers,
        activeUsers,
        blockedUsers,
        totalMeetings,
        scheduledMeetings,
        liveMeetings,
        completedMeetings,
        cancelledMeetings
    ] = await Promise.all([

        User.countDocuments(),

        User.countDocuments({
            status: "active"
        }),

        User.countDocuments({
            status: "blocked"
        }),

        Meeting.countDocuments(),

        Meeting.countDocuments({
            status: "scheduled"
        }),

        Meeting.countDocuments({
            status: "live"
        }),

        Meeting.countDocuments({
            status: "completed"
        }),

        Meeting.countDocuments({
            status: "cancelled"
        })
    ]);

    const metrics = {
        users:{
            total: totalUsers,
            active: activeUsers,
            blocked: blockedUsers
        },
        meetings:{
            total: totalMeetings,
            scheduled: scheduledMeetings,
            live: liveMeetings,
            completed: completedMeetings,
            cancelled: cancelledMeetings
        }
    };

    res
    .status(200)
    .json(new apiResponse(200, metrics, "System metrics Fetched Successfully"));
})

export {
    adminLogin,
    getAdminDashboard,
    getAllUsers,
    getUserById,
    updateUserStatus,
    updateUserRole,
    deleteUser,
    adminRefreshAccessToken,
    adminLogout,
    getAdminStatistics,
    getSystemMetrics
};