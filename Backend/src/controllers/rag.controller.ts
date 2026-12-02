import type{ Request, Response } from "express";
import mongoose, { MongooseError } from "mongoose";
import Meeting from "../models/meeting.model.js";
import generateRagAnswer from "../services/rag.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import apiError from "../utils/apiError.js";
import apiResponse from "../utils/apiResponse.js";

const generateMeetingAnswer = asyncHandler(async(req: Request, res: Response): Promise<void> =>{
    const { meetingId } = req.params;
    const { question } = req.body;

    if(typeof meetingId !== "string" || !mongoose.isValidObjectId(meetingId)){
        throw new apiError(400, "Invalid meeting ID");
    }

    if(typeof question !== "string" || question.trim().length === 0){
        throw new apiError(400, "Question is required");
    }

    const meeting = await Meeting.findById(meetingId);

    if(!meeting){
        throw new apiError(404, "Meeting not found");
    }

    const isHost = meeting.host.toString() === req.userId;
    
    const isParticipant = meeting.participants.some(
        participant => participant.toString() === req.userId
    );

    if(!isHost && !isParticipant){
        throw new apiError(403, "You dont have access to this meeting");
    }

    const result = await generateRagAnswer(
        question.trim(),
        meetingId
    );

    res
    .status(200)
    .json(new apiResponse(200, result, "Meeting question answered successfully"));
});

export {
    generateMeetingAnswer
};