import type { Request, Response } from "express";
import { type QueryFilter } from "mongoose";
import mongoose from "mongoose";
import Meeting, { type IMeeting } from "../models/meeting.model.js";
import type { MeetingDocument } from "../models/meeting.model.js";
import { 
    generateMeetingId, 
    generateMeetingPassword, 
    hashMeetingPassword 
} from "../services/meeting.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import apiError from "../utils/apiError.js";
import apiResponse from "../utils/apiResponse.js";
import bcrypt from "bcrypt";
import MeetingParticipant from "../models/meetingParticipant.model.js";
import { 
    getCacheMeeting, 
    cacheMeeting,
    invalidateMeetingCache
} from "../utils/meetingCache.js";

const createMeeting = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{
    const{
        title,
        description,
        participants,
        scheduledAt,
        meetingLink
    } = req.body;

    const meetingId = generateMeetingId();

    const meetingPassword = generateMeetingPassword();

    const hashedMeetingPassword = await hashMeetingPassword(meetingPassword);

    if(!title || !scheduledAt){
        throw new apiError(400, "Title, scheduledAt and are required");
    }

    const hasTimeZone = /(?:Z|[+-]\d{2}:\d{2})$/.test(scheduledAt);

    if(!hasTimeZone){
        throw new apiError(400, "scheduledAt must include timezone information");
    }

    const scheduledDate = new Date(scheduledAt);

    if(Number.isNaN(scheduledDate.getTime())){
        throw new apiError(400, "Invalid scheduled meeting date");
    }

    if(scheduledDate <= new Date()){
        throw new apiError(400, "Meeting cannot be scheduled in the past");
    }

    const meeting = await Meeting.create({
        title,
        description,
        host: req.userId,
        participants: participants || [],
        scheduledAt: scheduledDate,
        status: "scheduled",
        meetingId,
        meetingPassword: hashedMeetingPassword,
        meetingLink: `http://localhost:3000/meet/${meetingId}`
    });

    res
    .status(201)
    .json(new apiResponse(201,
        {
            meeting:{
                _id: meeting._id,
                title: meeting.title,
                description: meeting.description,
                host: meeting.host,
                participants: meeting.participants,
                scheduledAt: meeting.scheduledAt,
                status: meeting.status,
                meetingId: meeting.meetingId,
                meetingLink: meeting.meetingLink
            },
            meetingPassword
        }, "Meeting created successfully"
    ));
});

const createInstantMeeting = asyncHandler(async(req: Request, res: Response): Promise<void>=>{
    const meetingId = generateMeetingId();
    const meetingPassword = generateMeetingPassword();

    const hashedMeetingPassword = await hashMeetingPassword(meetingPassword);

    const meeting = await Meeting.create({
        title: "Instant Meeting",
        host: req.userId,
        participants: [],
        scheduledAt: new Date(),
        status: "live",
        meetingId,
        meetingPassword: hashedMeetingPassword,
        meetingLink: `http://localhost:3000/meet/${meetingId}`
    });

    await MeetingParticipant.create({
        meeting: meeting._id,
        user: req.userId,
        status: "joined",
        joinedAt: new Date()
    });

    res
    .status(201)
    .json(
        new apiResponse(
            201,
            {
                meeting:{
                    _id: meeting._id,
                    title: meeting.title,
                    host: meeting.host,
                    participants: meeting.participants,
                    scheduledAt: meeting.scheduledAt,
                    status: meeting.status,
                    meetingId: meeting.meetingId,
                    meetingLink: meeting.meetingLink
                },
                meetingPassword
            },
            "Instant meeting started successfully"
        ))
});

const getMeetingById = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{

    const meetingId = req.params.meetingId;

    if (typeof meetingId !== "string" || !meetingId.trim()) {
        throw new apiError(400, "Invalid meeting ID");
    }

    const isMongoId = mongoose.isValidObjectId(meetingId);

    const dbMeeting = isMongoId
        ? await Meeting.findById(meetingId).lean()
        : await Meeting.findOne({ meetingId }).lean();

    if (!dbMeeting) {
        throw new apiError(404, "Meeting not found");
    }

    let cachedMeeting = await getCacheMeeting(meetingId);

    let meeting: IMeeting &{ _id: mongoose.Types.ObjectId };

    if(cachedMeeting){
        meeting = JSON.parse(cachedMeeting);
        console.log("Meeting cache HIT");
    } else{


        meeting = dbMeeting as IMeeting &{
            _id: mongoose.Types.ObjectId
        };

        await cacheMeeting(meetingId, meeting);

        console.log("Meeting cache MISS")
    }

    const isHost = meeting.host.toString() === req.userId;

    const isParticipant = meeting.participants.some(
        participant => participant.toString() === req.userId
    );

    if(!isHost && !isParticipant){
        throw new apiError(403, "You don't have access to this meeting");
    }

    res
    .status(200)
    .json(new apiResponse(200, meeting, "Meeting fetched successfully"));
});

const updateMeeting = asyncHandler(async(
    req: Request,
    res: Response
):Promise<void> =>{
    const meetingId = req.params.meetingId;

    if(typeof meetingId !== "string"){
        throw new apiError(400, "Invalid meeting ID");
    }

    const{
        title,
        description,
        scheduledAt,
        meetingLink
    } = req.body;

    const meeting = await Meeting.findById(meetingId);

    if(!meeting){
        throw new apiError(404, "Meeting not found");
    }

    const isHost = meeting.host.toString() === req.userId;

    if(!isHost){
        throw new apiError(403, "Only Meeting host can update the meeting");
    }

    if(title !== undefined){
        meeting.title = title;
    }

    if(description !== undefined){
        meeting.description = description;
    }

    if (scheduledAt !== undefined) {
        const hasTimeZone = /(?:Z|[+-]\d{2}:\d{2})$/.test(scheduledAt);

        if (!hasTimeZone) {
            throw new apiError(400, "scheduledAt must include timezone info");
        }

        const scheduledDate = new Date(scheduledAt);

        if (Number.isNaN(scheduledDate.getTime())) {
            throw new apiError(400, "Invalid scheduled meeting date");
        }

        // Compare timestamps at minute precision because
        // the frontend date-time input doesn't preserve seconds.
        const existingScheduledDate = new Date(meeting.scheduledAt);

        const existingTimeInMinutes = Math.floor(
            existingScheduledDate.getTime() / 60000
        );

        const newTimeInMinutes = Math.floor(
            scheduledDate.getTime() / 60000
        );

        const isScheduleChanged =
            existingTimeInMinutes !== newTimeInMinutes;

        if (isScheduleChanged) {
            if (scheduledDate <= new Date()) {
                throw new apiError(400, "Meeting cannot be scheduled in past");
            }

            if (meeting.status !== "scheduled") {
                throw new apiError(
                    400,
                    "Only scheduled meetings can have their schedule changed"
                );
            }

            meeting.scheduledAt = scheduledDate;
        }
    }

    if(meetingLink !== undefined){
        meeting.meetingLink = meetingLink;
    }

    await meeting.save();

    await invalidateMeetingCache(meetingId);
    console.log("Meeting cache INVALIDATED");

    res
    .status(200)
    .json(new apiResponse(200, meeting, "Meeting updated successfully"));
});

const deleteMeeting = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{

    const meetingId = req.params.meetingId;

    if(typeof meetingId !== "string"){
        throw new apiError(400, "Invalid meeting ID");
    }

    const meeting = await Meeting.findById(meetingId);

    if(!meeting){
        throw new apiError(404, "Meeting not found");
    }

    const isHost = meeting.host.toString() === req.userId;

    if(!isHost){
        throw new apiError(403, "Only meeting host can delete the meeting");
    }

    await Meeting.findByIdAndDelete(meetingId);

    await invalidateMeetingCache(meetingId);
    console.log("Meeting cache INVALIDATED after deletion");

    res
    .status(200)
    .json(new apiResponse(200, null, "Meeting deleted successfully"));
});

const getUserMeetings = asyncHandler(async(
    req: Request,
    res: Response
):Promise<void> =>{

    const userId = req.userId
    const { upcoming, date } = req.query;

    const query: QueryFilter<IMeeting> = {
        $or:[
            { host: userId },
            { participants: userId }
        ]
    };

    if(upcoming === "true"){
        query.scheduledAt = {$gte: new Date()};
    }

    if(date){
        const startOfDay = new Date(`${date}T00:00:00.000Z`);
        const endOfDay = new Date(`${date}T23:59:59.999Z`);

        query.scheduledAt={
            $gte: startOfDay,
            $lte: endOfDay
        };
    }
    
    const meetings = await Meeting
        .find(query)
        .sort({ scheduledAt: 1 });

    res
    .status(200)
    .json(new apiResponse(200, meetings, "Meetings fetched successfully"));
});

const addParticipants = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{

    const meetingId  = req.params.meetingId;

    if(typeof meetingId !== "string"){
        throw new apiError(400, "Invalid meeting ID");
    }

    const { userId } = req.body;

    if(!userId){
        throw new apiError(400, "User Id is required");
    }

    const meeting = await Meeting.findById(meetingId);

    if(!meeting){
        throw new apiError(404, "Meeting not found");
    }

    const isHost = meeting.host.toString() === req.userId;

    if(!isHost){
        throw new apiError(403, "Only meeting host can add participants");
    }

    const isAlreadyParticipants = meeting.participants.some(
        participant => participant.toString() === userId
    );

    if(isAlreadyParticipants){
        throw new apiError(409, "User is already a participant");
    }

    meeting.participants.push(userId);
    await meeting.save();

    await invalidateMeetingCache(meetingId);
    console.log("Meeting cache INVALIDATED after adding participant");

    res
    .status(200)
    .json(new apiResponse(200, meeting, "Participant added successfully"));
});

const removeParticipant = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> => {

    const { meetingId, userId } = req.params;

    if (
        typeof meetingId !== "string" ||
        typeof userId !== "string"
    ) {
        throw new apiError(400, "Invalid meeting ID or user ID");
    }

    const meeting = await Meeting.findById(meetingId);

    if(!meeting){
        throw new apiError(404, "Meeting not found");
    }

    const isHost = meeting.host.toString() === req.userId;

    if(!isHost){
        throw new apiError(403, "Only meeting host can remove the participants");
    }

    const isParticipant = meeting.participants.some(
        participant => participant.toString() === userId
    );

    if(!isParticipant){
        throw new apiError(404, "User is not a participant");
    }

    meeting.participants = meeting.participants.filter(
        participant => participant.toString() !== userId
    );

    await meeting.save();

    await invalidateMeetingCache(meetingId);
    console.log("Meeting cache INVALIDATED after removing participant");

    res
    .status(200)
    .json(new apiResponse(200, meeting, "Participant removed successfully"));

});

const joinMeeting = asyncHandler(async(
    req: Request,
    res: Response
): Promise<void> =>{

    const { meetingId } = req.params;
    const { password } = req.body;

    if(!password){
        throw new apiError(400, "Meeting password is required");
    }

    const meeting = await Meeting
        .findOne({ meetingId } as QueryFilter<IMeeting>).lean();

    if(!meeting){
        throw new apiError(404, "Meeting not found");
    }


    if(meeting.status === "completed" || meeting.status === "cancelled"){
        throw new apiError(400, "This meeting is no longer available");
    }

    const isPasswordCorrect = await bcrypt.compare(password, meeting.meetingPassword);

    if(!isPasswordCorrect){
        throw new apiError(401, "Inavlid meeting password");
    }

    const existingParticipant = await MeetingParticipant.findOne({
        meeting: meeting._id,
        user: req.userId
    });

    if(existingParticipant){
        existingParticipant.status = "joined";
        existingParticipant.joinedAt = new Date();

        delete existingParticipant.leftAt;

        await existingParticipant.save();
    }else{
        await MeetingParticipant.create({
            meeting: meeting._id,
            user: req.userId,
            status: "joined",
            joinedAt: new Date()
        });
    }

    await Meeting.updateOne(
        { _id: meeting._id },
        { $addToSet: { participants: req.userId }}
    );


    res
    .status(200)
    .json(new apiResponse(
        200,
        {
            meetingId: meeting.meetingId,
            meetingLink: meeting.meetingLink,
            title: meeting.title,
            status: meeting.status
        },
        "Meeting joined successfully"
    ));
});

const leaveMeeting = asyncHandler(async (
    req: Request,
    res: Response
): Promise<void> => {

    const meetingId = req.params.meetingId;

    if (!meetingId || Array.isArray(meetingId)) {
        throw new apiError(400, "Invalid meeting ID");
    }

    const meeting: MeetingDocument | null = await Meeting.findOne({
        meetingId: meetingId
    });

    if (!meeting) {
        throw new apiError(404, "Meeting not found");
    }

    const participant = await MeetingParticipant.findOne({
        meeting: meeting._id,
        user: req.userId
    });

    if (!participant) {
        throw new apiError(404, "You have not joined this meeting");
    }

    if (participant.status === "left") {
        throw new apiError(400, "You already have left the meeting");
    }

    participant.status = "left";
    participant.leftAt = new Date();

    await participant.save();

    const remainingParticipants =
        await MeetingParticipant.countDocuments({
            meeting: meeting._id,
            status: "joined"
        });

    if (
        remainingParticipants === 0 &&
        meeting.status === "live"
    ) {
        meeting.status = "completed";
        await meeting.save();
    }

    res.status(200).json(
        new apiResponse(
            200,
            {
                meetingId: meeting.meetingId,
                participantStatus: participant.status,
                remainingParticipants,
                meetingStatus: meeting.status,
                leftAt: participant.leftAt
            },
            "Meeting left successfully"
        )
    );
});

const updateMeetingStatus = asyncHandler(async(
    req: Request,
    res: Response
):Promise<void> =>{

    const { meetingId } = req.params;
    const { status } = req.body;

    if(!mongoose.isValidObjectId(meetingId)){
        throw new apiError(400, "Invalid meeting ID");
    }

    if(!status){
        throw new apiError(400, "Meeting status is required");
    }

    const allowedStatuses = ["live", "completed", "cancelled"];

    if(!allowedStatuses.includes(status)){
        throw new apiError(400, "Invalid meeting status");
    }

    const meeting = await Meeting.findById(meetingId);

    if(!meeting){
        throw new apiError(404, "Meeting not found");
    }

    const isHost = meeting.host.toString() === req.userId;

    if(!isHost){
        throw new apiError(403, "Only meeting host can update meeting status");
    }

    const validTransition: Record <string, string[]> = {
        scheduled: ["live", "cancelled"],
        live:["completed"]
    };

    const allowedTransitions = validTransition[meeting.status] || [];

    if(!allowedTransitions.includes(status)){
        throw new apiError(400, `Cannot change meeting status from ${meeting.status} to ${status}`);
    }

    if(meeting.status === "completed" || meeting.status === "cancelled"){
        throw new apiError(400, `Meeting is already ${meeting.status}`);
    } 

    meeting.status = status as 
        "scheduled" | "live" | "completed" | "cancelled"

    await meeting.save();

    res
    .status(200)
    .json(new apiResponse(200, 
        { MeetingId: meeting.meetingId,
          status: meeting.status
        }, "Meeting status updated Successfully"
    ));
});


export {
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
};