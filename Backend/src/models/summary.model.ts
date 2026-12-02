import mongoose, { Schema } from "mongoose";

export interface ISummary{
    meeting: mongoose.Types.ObjectId;
    transcript: mongoose.Types.ObjectId
    overview: string;
    keyPoints: string[];
    decisions: string[];
    actionItems: string[];
}

const summarySchema = new Schema<ISummary>({
    meeting:{
        type: Schema.Types.ObjectId,
        ref: "Meeting",
        required: true
    },
    transcript:{
        type: Schema.Types.ObjectId,
        ref: "Transcript",
        required: true
    },
    overview:{
        type: String,
        required: true,
        trim: true
    },
    keyPoints:[{
        type: String,
        trim: true
    }],
    decisions:[{
        type: String,
        trim: true
    }],
    actionItems:[{
        type: String,
        trim: true
    }]

},{timestamps: true});

const Summary = mongoose.model<ISummary>("Summary", summarySchema);

export default Summary;