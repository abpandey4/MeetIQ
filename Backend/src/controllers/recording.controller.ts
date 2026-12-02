import mongoose from "mongoose";
import type{ Request, Response } from "express";
import fs from "fs";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import Meeting from "../models/meeting.model.js";
import Recording from "../models/recording.model.js";
import uploadtoCloudinary from "../services/cloudinary.service.js";

const findMeetingByIdentifier = async (meetingId: string) => {
    const isMongoId = mongoose.isValidObjectId(meetingId);

    return isMongoId
        ? await Meeting.findById(meetingId)
        : await Meeting.findOne({ meetingId });
};

const uploadMeetingRecording = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {

        const meetingId  = req.params.meetingId;
        if (typeof meetingId !== "string" || !meetingId.trim()) {
        throw new ApiError(400, "Invalid meeting ID");
    }

        const userId = req.userId;

        if (!req.file) {
            throw new ApiError(400, "Recording file is required");
        }

        const localFilePath = req.file.path;

        try {
     
            const meeting = await findMeetingByIdentifier(meetingId);

            if (!meeting) {
                throw new ApiError(404, "Meeting not found");
            }

            if (meeting.host.toString() !== userId) {
                throw new ApiError(
                    403,
                    "Only the meeting host can upload recordings"
                );
            }

            const cloudinaryResponse = await uploadtoCloudinary(
                localFilePath
            );

            if (!cloudinaryResponse) {
                throw new ApiError(
                    500,
                    "Recording upload to Cloudinary failed"
                );
            }

            // 5. Save recording metadata in MongoDB
            const recording = await Recording.create({
                meeting: meeting._id,
                recordingUrl: cloudinaryResponse.secure_url,
                publicId: cloudinaryResponse.public_id,
                duration: Number(req.body.duration) || 0,
                format: cloudinaryResponse.format,
                size: cloudinaryResponse.bytes,
                uploadedBy: userId,
            });

            res.status(201).json(
                new ApiResponse(
                    201,
                    recording,
                    "Meeting recording uploaded successfully"
                )
            );

        } finally {

            if (fs.existsSync(localFilePath)) {
                fs.unlinkSync(localFilePath);
            }
        }
    }
);

const getMeetingRecordings = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
        const meetingId = req.params.meetingId;

        if (typeof meetingId !== "string" || !meetingId.trim()) {
        throw new ApiError(400, "Invalid meeting ID");
    }
        const userId = req.userId;

        // 1. Find meeting
        const meeting = await findMeetingByIdentifier(meetingId);

        if (!meeting) {
            throw new ApiError(404, "Meeting not found");
        }

        // 2. Verify host or participant
        const isHost = meeting.host.toString() === userId;

        const isParticipant = meeting.participants.some(
            (participant) => participant.toString() === userId
        );

        if (!isHost && !isParticipant) {
            throw new ApiError(
                403,
                "You are not authorized to view these recordings"
            );
        }

        // 3. Fetch recordings
        const recordings = await Recording.find({
            meeting: meeting._id,
        })
            .populate("uploadedBy", "name email")
            .sort({ createdAt: -1 });

        // 4. Return recordings
        res.status(200).json(
            new ApiResponse(
                200,
                recordings,
                "Meeting recordings fetched successfully"
            )
        );
    }
);

export { 
    uploadMeetingRecording,
    getMeetingRecordings,
    
};