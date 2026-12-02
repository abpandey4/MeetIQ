import mongoose, { Schema } from "mongoose";



export interface ITranscriptSegement{
    _id: mongoose.Types.ObjectId;
    start: number;
    end: number;
    text: string;
}

export interface ITranscript{
    meeting: mongoose.Types.ObjectId;
    text: string;
    segments:{
        start: number;
        end: number;
        text: string;
    }[];
    language?: string; 
}

const transcriptSchema = new Schema<ITranscript>(
    {
        meeting:{
            type: Schema.Types.ObjectId,
            ref: "Meeting",
            required: true
        },
        text:{
            type: String,
            required: true,
            trim: true
        },
        segments:[
            {
                start:{
                    type: Number,
                    required: true
                },
                end:{
                    type: Number,
                    required: true
                },
                text:{
                    type: String,
                    required: true,
                    trim: true
                }
            }
        ],
        language:{
            type: String,
            trim: true
        }
    },
    { timestamps: true}
);

const Transcript = mongoose.model<ITranscript>("Transcript", transcriptSchema);

export default Transcript;