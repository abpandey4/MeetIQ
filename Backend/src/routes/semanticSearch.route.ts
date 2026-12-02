import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import { searchMeetingTranscript } from "../controllers/semanticSearch.controller.js";

const router = Router();

router.post("/:meetingId", verifyJWT, searchMeetingTranscript);

export default router;


