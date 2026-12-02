import { Router } from "express";

const router = Router();

router.get("/health", (req,res) => {
    res.status(200)
    .json({
        success: true,
        message: "MeetIQ Backend Server is Running"
    });
});

export default router;