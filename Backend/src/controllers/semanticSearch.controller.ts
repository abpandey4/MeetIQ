import type {Request, Response} from "express";
import mongoose from "mongoose";
import Meeting from "../models/meeting.model.js";
import semanticSearch from "../services/semanticSearch.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import apiError from "../utils/apiError.js";
import apiResponse from "../utils/apiResponse.js";

const searchMeetingTranscript = asyncHandler(async(req: Request, res: Response):Promise<void> =>{
    const { meetingId } = req.params;
    const { query, limit, minScore } = req.body;

    if(typeof meetingId !== "string" || !mongoose.isValidObjectId(meetingId)){
        throw new apiError(400, "Invalid meeting ID");
    }

    if(typeof query !== "string" || query.trim().length === 0){
        throw new apiError(400, "Search Query is required");
    }

    if (limit !== undefined && (!Number.isInteger(Number(limit)) || Number(limit) < 1 || Number(limit) > 20)) {
        throw new apiError(400, "Limit must be between 1 and 20");
    }

    if (minScore !== undefined && (Number(minScore) < 0 || Number(minScore) > 1)) {
        throw new apiError(400, "Minimum score must be between 0 and 1");
    }

    const meeting = await Meeting.findById(meetingId);

    if(!meeting){
        throw new apiError(404, "Meeting not Found");
    }

    const isHost = meeting.host.toString() === req.userId;

    const isParticipant = meeting.participants.some(
        participant => participant.toString() === req.userId
    );

    if(!isHost && !isParticipant){
        throw new apiError(403, "You dont have access to this meeting");
    }

    const result = await semanticSearch(
        query.trim(),
        meetingId,
        {
            limit: Number(limit) || 5,
            minScore: Number(minScore) || 0,
        }
    );

    res
    .status(200)
    .json(new apiResponse(200, result, "Meeting transcript search completed successfully"));
        
});

export {
    searchMeetingTranscript
};
