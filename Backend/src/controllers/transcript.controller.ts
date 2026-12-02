import type{ Request, Response } from "express";
import type{ Server } from "socket.io";
import axios from "axios";
import FormData from "form-data";
import mongoose from "mongoose";
import Meeting from "../models/meeting.model.js";
import Transcript from "../models/transcript.model.js";
import Summary from "../models/summary.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import apiError from "../utils/apiError.js";
import apiResponse from "../utils/apiResponse.js";
import cleanTranscript from "../utils/cleanTranscript.js";
import chunkText from "../utils/textChunking.js";
import generateEmbedding from "../services/embedding.service.js";
import TranscriptChunk from "../models/transcriptChunk.model.js";
import generateTranscriptChunksService from "../services/transcriptChunk.services.js";


const transcribeMeeting = asyncHandler(async(req: Request, res: Response):Promise<void>=>{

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
    )

    if(!isHost && !isParticipant){
        throw new apiError(403, "You dont have access to this meeting");
    }

    if(!isHost){
        throw new apiError(403, "Only the meeting host can upload audio");
    }

    if(!req.file){
        throw new apiError(400, "Audio file is required");
    }

    const offsetSeconds = Number(req.body.offsetSecond ?? 0);
    
    if(!Number.isFinite(offsetSeconds) || offsetSeconds < 0){
        throw new apiError(400, "Invalid audio offset");
    }

    const aiServiceUrl = process.env.AI_SERVICE_URL;

    if(!aiServiceUrl){
        throw new apiError(500, "AI service URL is not configured");
    }

    //prepare audio file for FastAPI

    const formData = new FormData();

    formData.append("file",
        req.file.buffer,
        {
            filename: req.file.originalname,
            contentType: req.file.mimetype
        }
    );

    //send audio file to Whisper

    const aiResponse = await axios.post(
        `${aiServiceUrl}/transcribe`,
        formData,
        {
            headers: formData.getHeaders(),
            timeout: 120000,
            maxBodyLength: Infinity
        }
    );

    const transcription = aiResponse.data;

    const adjustedSegments = (transcription.segments ?? []).map((segment:{
        start: number;
        end: number;
        text: string;
    }) => ({
        start: segment.start + offsetSeconds,
        end: segment.end + offsetSeconds,
        text: segment.text.trim()
    })).filter((segment:{
        start: number;
        end: number;
        text: string;
    })=> segment.text.length > 0);
        if(adjustedSegments.length === 0){
            res
             .status(200)
             .json(new apiResponse(200, null, "No speech detected in this audio chunk"));
            
            return
        }

    let savedTranscription = await Transcript.findOne({ meeting: meeting._id });

    if (!savedTranscription) {
            savedTranscription = await Transcript.create({
                meeting: meeting._id,
                text: transcription.text.trim(),
                segments: adjustedSegments,
                language: transcription.language
            });
        } else {
            savedTranscription.text = [
                savedTranscription.text,
                transcription.text.trim()
            ].filter(Boolean).join(" ");

            savedTranscription.segments.push(...adjustedSegments);

            savedTranscription.language = savedTranscription.language || transcription.language;

            await savedTranscription.save();
        }

        await generateTranscriptChunksService(meeting._id);

        const newSegments = savedTranscription.segments.slice(-adjustedSegments.length)
    
        const payload = {
            meetingId: meeting.meetingId,
            segments: newSegments.map(segment =>({
                id: (segment as typeof segment & {
                    _id: mongoose.Types.ObjectId;
                })._id.toString(),
                speaker: "Meeting audio",
                text: segment.text,
                start: segment.start,
                end: segment.end
            }))
        }

        const io = req.app.get("io") as Server | undefined;

        if (io) {
            io.to(`meeting:${meeting.meetingId}`).emit(
                "transcript:segments",
                payload
            );
        }

        res
        .status(201)
        .json(new apiResponse(201, savedTranscription, "Transcript Updated successfully"));
});

const getMeetingTranscript = asyncHandler(async(req: Request, res: Response):Promise<void> =>{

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
        throw new apiError(403, "You dont have access to this meeting");
    }

    const transcript = await Transcript.findOne({
        meeting: meeting._id
    });

    if(!transcript){
        throw new apiError(404, "Transcript not found");
    }

    res
    .status(200)
    .json(new apiResponse(200, transcript, "Transcript fetched succeesfully"));
});

const generateMeetingSummary = asyncHandler(async(req: Request, res: Response):Promise<void> =>{
    const meetingId = req.params.meetingId;

    if(typeof meetingId !== "string" || !mongoose.isValidObjectId(meetingId)){
        throw new apiError(400, "Invid meeting ID");
    }

    const meeting = await Meeting.findById(meetingId);

    if(!meeting){
        throw new apiError(404, "Meeting not found");
    }

    const isHost = meeting.host.toString() === req.userId;

    const isParticipant = meeting.participants.some(
        participant => participant.toString() === req.userId
    )

    if(!isHost && !isParticipant){
        throw new apiError(403, "You dont have a access to this meeting");
    }

    const transcript = await Transcript.findOne({
        meeting: meeting._id
    });

    if(!transcript){
        throw new apiError(404, "Transcript not found");
    }

    const aiServiceUrl = process.env.AI_SERVICE_URL;

    if(!aiServiceUrl){
        throw new apiError(500, "AI service URL is not configured")
    }

    const aiResponse = await axios.post(
        `${aiServiceUrl}/summarize`,
        {
            transcript: transcript.text
        },
        {
            timeout: 120000
        }
    );

    const{
        overview,
        keyPoints,
        decisions,
        actionItems
    } = aiResponse.data

    const savedSummary = await Summary.create({
        meeting: meeting._id,
        transcript: transcript._id,
        overview,
        keyPoints,
        decisions,
        actionItems
    });

    res
    .status(201)
    .json(new apiResponse(201, savedSummary, "Meeting summary generated successfully"));
});

const getMeetingSummary = asyncHandler(async(req: Request, res: Response):Promise<void> =>{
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
        throw new apiError(403, "You dont have access to this meeting");
    }

    const summary = await Summary.findOne({
        meeting: meeting._id
    }).populate("meeting", "title scheduledAt");

    if(!summary){
        throw new apiError(404, "Meeting summary not found");
    }

    res
    .status(200)
    .json(new apiResponse(200, summary, "Meeting summary fetched successfully"));
});

const getLatestMeetingSummary = asyncHandler(async(req: Request, res: Response):Promise<void>=>{
    
    const meetings = await Meeting.find({
        $or:[
            {host: req.userId},
            {participants: req.userId}
        ]
    }).select("_id");

    const meetingIds = meetings.map(meeting => meeting._id );

    const latestSummary = await Summary.findOne({
        meeting: { $in: meetingIds }
    })
        .sort({ createdAt: -1 })
        .populate("meeting", "title scheduledAt");

    if(!latestSummary){
        res
        .status(200)
        .json(new apiResponse(200, null, "No meeting summary found"));
    
    return;
    }

    res
    .status(200)
    .json(new apiResponse(200, latestSummary, "Latest meeting summary fetched successfully"));
});

const getUserTranscript = asyncHandler(async(req: Request, res: Response):Promise<void> =>{
    const userId = req.userId;

    const meetings = await Meeting.find({
        $or:[
          { host: userId },
          { participants: userId }
        ]
    }).select("_id title scheduledAt");

    const meetingIds = meetings.map((meeting)=> meeting._id);

    const transcripts = await Transcript.find({
        meeting: {$in: meetingIds}
    })
    .populate("meeting", "title scheduledAt")
    .sort({ createdAt: -1 });

    res
    .status(200)
    .json(new apiResponse(200, transcripts, "User transcript fetched succefully "));
});


export {
    transcribeMeeting,
    getMeetingTranscript,
    generateMeetingSummary,
    getMeetingSummary,
    getLatestMeetingSummary,
    getUserTranscript
}