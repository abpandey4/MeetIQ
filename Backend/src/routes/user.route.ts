import { Router } from "express";

import { 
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
} from "../controllers/user.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";
import {
    LoginRateLimiter,
    RegisterRateLimiter,
    ForgotPasswordRateLimiter,
    ResetPasswordRateLimiter,
    RefreshTokenRateLimiter,
} from "../middlewares/rateLimit.middleware.js";
import upload from "../middlewares/multer.middleware.js";



const router = Router();

router.post("/register", RegisterRateLimiter ,registerUser);

router.post("/forgot-password", ForgotPasswordRateLimiter, forgotPassword);

router.post("/reset-password", ResetPasswordRateLimiter ,resetPassword);

router.post("/login", LoginRateLimiter, loginUser);

router.get("/profile", verifyJWT, getCurrentUser);

router.get("/dashboard", verifyJWT, getUserDashboard);

router.patch("/profile", verifyJWT, updateProfile);

router.post("/refresh-token", RefreshTokenRateLimiter, refreshAccessToken);

router.patch("/avatar", verifyJWT, upload.single("avatar"), updateAvatar);

router.post("/logout", verifyJWT, logoutUser);

export default router;