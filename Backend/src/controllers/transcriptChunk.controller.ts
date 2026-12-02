import type { Request, Response } from "express";
import mongoose from "mongoose";
import Meeting from "../models/meeting.model.js";
import Transcript from "../models/transcript.model.js";
import TranscriptChunk from "../models/transcriptChunk.model.js";
import cleanTranscript from "../utils/cleanTranscript.js";
import generateEmbedding from "../services/embedding.service.js";

import chunkText from "../utils/textChunking.js";
import asyncHandler from "../utils/asyncHandler.js";
import apiError from "../utils/apiError.js";
import apiResponse from "../utils/apiResponse.js";


const generateTranscriptChunks = asyncHandler(async(req: Request, res: Response):Promise<void> =>{

    const meetingId = req.params.meetingId;

    if(typeof meetingId !== "string" || !mongoose.isValidObjectId(meetingId)){
        throw new apiError(400, "Invalid meeting ID");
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
        throw new apiError(403, "You don't have access to this meeting");
    }

    const transcript = await Transcript.findOne({
        meeting: meeting._id
    });

    if(!transcript){
        throw new apiError(404, "Transcript not found");
    }

    const cleanedText = cleanTranscript(transcript.text);

    const chunks = chunkText(cleanedText, 500, 50);

    if(chunks.length === 0){
        throw new apiError(400, "Transcript conaatins no text to chunk");
    }

    const chunksWithEmbeddings = await Promise.all(
        chunks.map(async(chunk) =>{
            const embedding = await generateEmbedding(chunk.text);

            return{
                meeting: meeting._id,
                transcript: transcript._id,
                chunkIndex: chunk.chunkIndex,
                text: chunk.text,
                embedding
            };
 
        })
    );
    await TranscriptChunk.deleteMany({
                transcript: transcript._id
            });

    const savedChunks = await TranscriptChunk.insertMany(
        chunksWithEmbeddings
    );

    res
    .status(201)
    .json(new apiResponse(201, savedChunks, "Transcript chunks generated successfully"));

});

export {
    generateTranscriptChunks
};