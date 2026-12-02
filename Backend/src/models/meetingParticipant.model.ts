import mongoose, { Schema } from "mongoose";

interface IMeetingParticipant{
    meeting: mongoose.Types.ObjectId;
    user: mongoose.Types.ObjectId;
    status: "joined" | "left";
    joinedAt: Date;
    leftAt?: Date;
}

const meetingParticipantSchema = new Schema<IMeetingParticipant>(
    {
        meeting:{
            type: Schema.Types.ObjectId,
            ref: "Meeting",
            required: true
        },
        user:{
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status:{
            type: String,
            enum:["joined", "left"],
            default: "joined"
        },
        joinedAt:{
            type: Date,
            default: Date.now
        },
        leftAt:{
            type: Date
        }
    },{ timestamps: true }
);

const MeetingParticipant = mongoose.model<IMeetingParticipant>(
    "MeetingParticipant",
    meetingParticipantSchema
);

export default MeetingParticipant;