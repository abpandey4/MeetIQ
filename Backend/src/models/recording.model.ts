import mongoose, { Schema, Document } from "mongoose";

export interface IRecording extends Document {
    meeting: mongoose.Types.ObjectId;
    recordingUrl: string;
    publicId: string;
    duration: number;
    format: string;
    size: number;
    uploadedBy: mongoose.Types.ObjectId;
}

const recordingSchema = new Schema<IRecording>(
    {
        meeting: {
            type: Schema.Types.ObjectId,
            ref: "Meeting",
            required: true,
        },

        recordingUrl: {
            type: String,
            required: true,
        },

        publicId: {
            type: String,
            required: true,
        },

        duration: {
            type: Number,
            default: 0,
        },

        format: {
            type: String,
            required: true,
        },

        size: {
            type: Number,
            default: 0,
        },

        uploadedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const Recording = mongoose.model<IRecording>("Recording",recordingSchema);

export default Recording;