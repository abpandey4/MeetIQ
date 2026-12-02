import mongoose, { Schema, type Document } from "mongoose";

export interface IMessage extends Document{
    meeting: mongoose.Types.ObjectId;
    sender: mongoose.Types.ObjectId;
    content: string;
    readBy: mongoose.Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
    {
        meeting:{
            type: Schema.Types.ObjectId,
            ref: "Meeting",
            required: true
        },
        sender:{
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        content:{
            type: String,
            required: true,
            trim: true,
            maxlength: 5000
        },
        readBy:[
            {
                type: Schema.Types.ObjectId,
                ref: "User"
            }
        ]
    },
    {timestamps: true}
);

messageSchema.index({ meeting: 1, createdAt: -1});

const Message = mongoose.model<IMessage>("Message", messageSchema);

export default Message;

