import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import {
    generateMeetingAnswer
} from "../controllers/rag.controller.js";

const ragRouter = Router();

ragRouter.post("/:meetingId", verifyJWT, generateMeetingAnswer);

export default ragRouter;