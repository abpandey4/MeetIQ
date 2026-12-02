import mongoose, {Schema} from "mongoose";

export interface ITranscriptChunk{
    meeting: mongoose.Types.ObjectId;
    transcript: mongoose.Types.ObjectId;
    chunkIndex: number;
    text: string;
    start?: number;
    end?: number;
    embedding?: number[];
}

const transcriptChunkSchema = new Schema<ITranscriptChunk>(
    {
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
        chunkIndex:{
            type: Number,
            required: true,
            min: 0
        },
        text:{
            type: String,
            required: true,
            trim: true
        },
        embedding:{
            type: [Number],
            default: undefined
        },
        start:{
            type: Number,
            min: 0
        },
        end:{
            type: Number,
            min:0
        }
    },{timestamps: true}
);

const TranscriptChunk = mongoose.model<ITranscriptChunk>("TranscriptChunk", transcriptChunkSchema);

export default TranscriptChunk;