import type { Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import apiError from "../utils/apiError.js";
import agoraToken from "agora-token";
import Meeting from "../models/meeting.model.js";
import MeetingParticipant from "../models/meetingParticipant.model.js";

const generateAgoraToken = asyncHandler(async(req:Request, res: Response)=>{

    const { RtcTokenBuilder, RtcRole } = agoraToken;

    const meetingId = req.params.meetingId as string;

    const userId = req.userId;

    if(!meetingId){
        throw new apiError(400, "Meeting ID is required");
    }

    if(!userId){
        throw new apiError(401, "Authentication required");
    }

    const appId = process.env.AGORA_APP_ID;
    const appCertificate = process.env.AGORA_APP_CERTIFICATE;

    if(!appId || !appCertificate){
        throw new apiError(500, "Agora configuration is missing");
    }

    const meeting = await Meeting.findOne({ meetingId });

    if(!meeting){
        throw new apiError(404, "Meeting not found");
    }

    if(meeting.status === "completed" || meeting.status === "cancelled"){
        throw new apiError(400, "This meeting is no longer available");
    }

    const isHost = meeting.host.toString() === userId;

    const isParticipant = meeting.participants.some(
        (participantId) => participantId.toString() === userId
    );

    if(!isHost && !isParticipant){
        throw new apiError(403, "You are not authorised to access this meeting");
    }

    if(!isHost){
        const participantRecord = await MeetingParticipant.findOne({
            meeting: meeting._id,
            user: userId,
            status: "joined"
        });

        if(!participantRecord){
            throw new apiError(403, "Join the meeting before requesting a video token");
        }
    }

    const uid = Number(BigInt("0x" +userId.replace(/-/g, "").slice(-8)) % 2147483647n) || 1;

    const channelName = meeting.meetingId;

    const currentTimestamp = Math.floor(Date.now() / 1000);
    const tokenExpirationInSeconds = 3600;
    const privilegeExpirationInSeconds = 3600;

    const token = RtcTokenBuilder.buildTokenWithUid(
        appId,
        appCertificate,
        channelName,
        uid,
        RtcRole.PUBLISHER,
        currentTimestamp + tokenExpirationInSeconds,
        currentTimestamp + privilegeExpirationInSeconds
    );

    res
    .status(200)
    .json({
        success: true,
        message: "Agora token generated successfully",
        data: {
            appId,
            channelName,
            uid,
            token,
            expiresIn: tokenExpirationInSeconds
        }
    });

});


export default generateAgoraToken;
