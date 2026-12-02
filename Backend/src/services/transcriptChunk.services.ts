import mongoose from "mongoose";
import Transcript from "../models/transcript.model.js";
import TranscriptChunk from "../models/transcriptChunk.model.js";
import cleanTranscript from "../utils/cleanTranscript.js";
import chunkText from "../utils/textChunking.js";
import generateEmbedding from "./embedding.service.js";

const generateTranscriptChunks = async (meetingId: mongoose.Types.ObjectId) => {

    const transcript = await Transcript.findOne({
        meeting: meetingId
    });

    if (!transcript) {
        throw new Error("Transcript not found");
    }

    const cleanedText = cleanTranscript(transcript.text);

    const chunks = chunkText(cleanedText, 500, 50);

    if (chunks.length === 0) {
        throw new Error("Transcript contains no text to chunk");
    }

    const chunksWithEmbeddings = await Promise.all(
        chunks.map(async (chunk) => {
            const embedding = await generateEmbedding(chunk.text);

            return {
                meeting: meetingId,
                transcript: transcript._id,
                chunkIndex: chunk.chunkIndex,
                text: chunk.text,
                embedding
            };
        })
    );

    await TranscriptChunk.deleteMany({
        transcript: transcript._id
    });

    const savedChunks = await TranscriptChunk.insertMany(
        chunksWithEmbeddings
    );

    return savedChunks;
};

export default generateTranscriptChunks;