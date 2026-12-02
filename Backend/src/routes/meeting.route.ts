import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";

import { 
    createMeeting,
    createInstantMeeting,
    getMeetingById,
    updateMeeting,
    deleteMeeting,
    getUserMeetings,
    addParticipants,
    removeParticipant,
    joinMeeting,
    leaveMeeting,
    updateMeetingStatus
} from "../controllers/meeting.controller.js";

import generateAgoraToken from "../controllers/agora.controller.js";
import { 
    transcribeMeeting,
    getMeetingTranscript,
    generateMeetingSummary,
    getMeetingSummary,
    getLatestMeetingSummary,
    getUserTranscript
 } from "../controllers/transcript.controller.js";

 import { 
    uploadMeetingRecording,
    getMeetingRecordings 
} from "../controllers/recording.controller.js";

import { generateTranscriptChunks } from "../controllers/transcriptChunk.controller.js";
import audioUpload from "../middlewares/audioUpload.middleware.js";


const router = Router();


router.post("/", verifyJWT, createMeeting);

router.post("/instant", verifyJWT, createInstantMeeting);

router.post("/:meetingId/participants", verifyJWT, addParticipants);

router.get("/", verifyJWT, getUserMeetings);

router.get("/summary/latest", verifyJWT, getLatestMeetingSummary);

router.get("/transcripts", verifyJWT, getUserTranscript);

router.get("/:meetingId", verifyJWT, getMeetingById);

router.patch("/:meetingId", verifyJWT, updateMeeting);

router.patch("/:meetingId/status", verifyJWT, updateMeetingStatus);

router.delete("/:meetingId/participants/:userId", verifyJWT, removeParticipant);

router.delete("/:meetingId", verifyJWT, deleteMeeting);

router.post("/:meetingId/join", verifyJWT, joinMeeting);

router.post("/:meetingId/token", verifyJWT, generateAgoraToken)

router.post("/:meetingId/leave", verifyJWT, leaveMeeting);

router.post("/:meetingId/transcript", verifyJWT, audioUpload.single("file"), transcribeMeeting);

router.get("/:meetingId/transcript", verifyJWT, getMeetingTranscript);

router.post("/:meetingId/summary", verifyJWT, generateMeetingSummary);

router.get("/:meetingId/summary", verifyJWT, getMeetingSummary);

router.post("/:meetingId/chunks", verifyJWT, generateTranscriptChunks);

router.post("/:meetingId/recording", verifyJWT, upload.single("recording"), uploadMeetingRecording);

router.get("/:meetingId/recordings", verifyJWT, getMeetingRecordings);



export default router;