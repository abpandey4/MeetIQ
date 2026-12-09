import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import apiError from "../utils/apiError.js"
import apiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt.js";
import jwtConfig from "../config/jwt.config.js";
import uploadtoCloudinary  from "../services/cloudinary.service.js";
import Meeting from "../models/meeting.model.js";
import { randomBytes, createHash } from "node:crypto";
import sendPasswordResetEmail from "../services/email.service.js";


const registerUser = asyncHandler(async(req: Request, res: Response):Promise<void> =>{
    const {name, email, password} = req.body;

    if(!name || !email || !password){
        throw new apiError(400, "Name, email and password are required");
    }

    const existingUser = await User.findOne({email});

    if(existingUser){
        throw new apiError(400, "User with email already exists");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
        name,
        email,
        passwordHash
    });

    const responseData = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status:user.status
    };

    res
        .status(201)
        .json(new apiResponse(201, responseData, "User registered Successfully"));
});

const forgotPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { email } = req.body;

        if (!email || typeof email !== "string") {
            throw new apiError(400, "Email is required");
        }

        const genericMessage =
            "If an account exists with this email, a password reset link will be sent.";

            
        const user = await User.findOne({
            email: email.trim().toLowerCase(),
        });


        if (!user) {
            res.status(200).json(
                new apiResponse(200, null, genericMessage)
            );
            return;
        }

        const resetToken = randomBytes(32).toString("hex");

        const hashedToken = createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = new Date(
            Date.now() + 15 * 60 * 1000
        );

        await user.save({ validateBeforeSave: false });

        const frontendUrl = process.env.FRONTEND_URL;

        if (!frontendUrl) {
            user.resetPasswordToken = null;
            user.resetPasswordExpires = null;

            await user.save({ validateBeforeSave: false });

            throw new apiError(
                500,
                "Password recovery is not configured"
            );
        }

        const resetUrl =
            `${frontendUrl.replace(/\/$/, "")}/reset-password?token=${resetToken}`;

        console.log("[Forgot Password] Attempting to send reset email");

        try {
            await sendPasswordResetEmail({
                to: user.email,
                resetUrl,
            });
        } catch {
            user.resetPasswordToken = null;
            user.resetPasswordExpires = null;

            await user.save({ validateBeforeSave: false });

            throw new apiError(
                500,
                "Unable to send password reset email"
            );
        }

        res.status(200).json(
            new apiResponse(200, null, genericMessage)
        );
});

const resetPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { token, newPassword } = req.body;

        if (
            typeof token !== "string" ||
            !token.trim() ||
            typeof newPassword !== "string" ||
            !newPassword
        ) {
            throw new apiError(
                400,
                "Reset token and new password are required"
            );
        }

        if (newPassword.length < 8) {
            throw new apiError(
                400,
                "Password must be at least 8 characters long"
            );
        }

        const hashedToken = createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: new Date() },
        });

        if (!user) {
            throw new apiError(
                400,
                "Invalid or expired password reset token"
            );
        }

        user.passwordHash = await bcrypt.hash(newPassword, 10);
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;

        await user.save();

        res.status(200).json(
            new apiResponse(
                200,
                null,
                "Password reset successful. Please log in with your new password."
            )
        );
});

const loginUser = asyncHandler(async(req: Request, res: Response): Promise<void> =>{
    const { email, password } = req.body;

    if(!email || !password){
        throw new apiError(400, "Email and password are required");
    }

    const user = await User.findOne({ email });

    if(!user){
        throw new apiError(401, "Invalid Email or password");
    }

    const isPasswordCorrect = await bcrypt.compare(
        password, 
        user.passwordHash
    );

    if(!isPasswordCorrect){
        throw new apiError(401, "Invalid email or password");
    }

    const accessToken = generateAccessToken(
        user._id.toString()
    );

    const refreshToken = generateRefreshToken(
        user._id.toString()
    );

    user.refreshToken = refreshToken;
    user.lastloginAt = new Date();
    await user.save();


    const responseData = {
        user:{
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status
        },
        accessToken,
    };
    res
      .status(200)
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
      })
      .json(new apiResponse(200, responseData, "Login Successfully"));
});

const getCurrentUser = asyncHandler(async(req: Request, res: Response): Promise<void> =>{
    const user = await User.findById(req.userId)
    .select("-passwordHash");

    if(!user){
        throw new apiError(404, "User not found");
    }

    res
     .status(200)
     .json(new apiResponse(200, user, "Current user fetched Successfully"));

});

const getUserDashboard = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> => {

    const user = await User.findById(req.userId)
        .select("-password -refreshToken");

    if(!user){
        throw new apiError(404, "User not found");
    }

    const meetings = await Meeting.find({
        $or:[
            {host: req.userId},
            {participants: req.userId}
        ]
    });

    const meetingStats = {
        total: meetings.length,

        scheduled: meetings.filter(
            meeting => meeting.status === "scheduled"
        ).length,

        live: meetings.filter(
            meeting => meeting.status === "live"
        ).length,

        completed: meetings.filter(
            meeting => meeting.status === "completed"
        ).length,

        cancelled: meetings.filter(
            meeting => meeting.status === "cancelled"
        ).length
    };

    const upcomingMeetings = meetings.filter(
        meeting => meeting.status === "scheduled" &&
        new Date(meeting.scheduledAt) > new Date()
    )
    .sort((a,b) => 
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()).slice(0,5);

    const dashboardData = {
        user:{
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            avatar: user.avatar
        },

        meetingStats,
        upcomingMeetings
    };

    res
    .status(200)
    .json(new apiResponse(200, dashboardData, "User dashboard fetched successfully"));
});

const refreshAccessToken = asyncHandler(async (req: Request, res: Response): Promise<void> => {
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
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
      })
      .json(new apiResponse(200,{accessToken},"Access token refreshed successfully"));

    }catch(error) {
      throw new apiError(401, error instanceof Error? error.message: "Invalid refresh token");
    }
});

const updateProfile = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{
    
    const { name, email } = req.body;

    if(!name && !email){
        throw new apiError(400, "Atleast one field is required");
    }

    const user = await User.findById(req.userId);

    if(!user){
        throw new apiError(404, "User not found");
    }

    if(email && email !== user.email){
        const existingUser = await User.findOne({
            email,
            _id: { $ne: user._id }
        });

        if(existingUser){
            throw new apiError(409, "Email is already in use");
        }

        user.email = email
    }

    if(name){
        user.name = name;
    }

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
     .json(new apiResponse(200, responseData, "Profile update Successfully"));

});

const logoutUser = asyncHandler(async(req: Request, res: Response):Promise<void> =>{
    const user = await User.findById(req.userId);

    if(!user){
        throw new apiError(404, "User not found");
    }

    user.refreshToken = null;

    await user.save({
        validateBeforeSave: false
    });
    
    res
     .status(200)
     .clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
     })
     .json(new apiResponse(200, null, "Logout Successfully"))

});

const updateAvatar = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{
    const avatarLocalPath = req.file?.path;

    if(!avatarLocalPath){
        throw new apiError(400, "Avatar file is required");
    }

    const user = await User.findById(req.userId);

    if(!user){
        throw new apiError(404, "User not found");
    }

    const uploadedAvatar = await uploadtoCloudinary(avatarLocalPath);

    if(!uploadedAvatar?.secure_url){
        throw new apiError(500,"Avatar upload failed");
    }

    user.avatar = uploadedAvatar.secure_url;

    await user.save({
        validateBeforeSave: false,
    });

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
     .json(new apiResponse(200, responseData, "Avatar Updated Successfully"));
});

export {
    registerUser, 
    loginUser,
    getCurrentUser,
    getUserDashboard,
    refreshAccessToken,
    updateProfile,
    logoutUser,
    updateAvatar,
    forgotPassword,
    resetPassword
};
