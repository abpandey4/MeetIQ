import mongoose, { Schema, type Model, type HydratedDocument} from "mongoose";

export interface IMeeting{
    title: string;
    description?: string;
    host: mongoose.Types.ObjectId;
    participants: mongoose.Types.ObjectId[];
    scheduledAt: Date;
    status: "scheduled" | "live" | "completed" | "cancelled";
    meetingId: string;
    meetingPassword: string; 
    meetingLink: string;
}

export type MeetingDocument = HydratedDocument<IMeeting>;

const meetingSchema = new Schema<IMeeting>(
    {
        title:{
            type: String,
            required: true,
            trim: true
        },
        description:{
            type: String,
            trim: true
        },
        host:{
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        participants:[
            {
                type: Schema.Types.ObjectId,
                ref: "User"
            }
        ],
        scheduledAt:{
            type: Date,
            required: true
        },
        status:{
            type: String,
            enum: ["scheduled", "live", "completed", "cancelled"],
            default: "scheduled"
        },
        meetingId:{
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        meetingPassword:{
            type: String,
            required: true
        },
        meetingLink:{
            type: String, 
            required: true,
            trim: true
        },
    },
    { timestamps: true}
);



const Meeting: Model<IMeeting> = mongoose.model<IMeeting>(
    "Meeting",
    meetingSchema
);

export default Meeting;