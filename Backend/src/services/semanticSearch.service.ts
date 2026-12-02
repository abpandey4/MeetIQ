import mongoose from "mongoose";
import TranscriptChunk from "../models/transcriptChunk.model.js";
import generateEmbedding from "./embedding.service.js";

interface SemanticSearchOptions {
    limit?: number;
    minScore?: number;
}

const semanticSearch = async (
    query: string,
    meetingId: string,
    options: SemanticSearchOptions = {}
) => {
    const { limit = 5, minScore = 0 } = options;

    const queryEmbedding = await generateEmbedding(query);

    const meetingObjectId = new mongoose.Types.ObjectId(meetingId);

    const chunkCount = await TranscriptChunk.countDocuments({
        meeting: meetingObjectId,
    });

    console.log("Semantic Search Debug:", {
        collection: TranscriptChunk.collection.name,
        chunkCount,
        meetingId,
        limit,
        minScore,
    });

    const result = await TranscriptChunk.aggregate([
        {
            $vectorSearch: {
                index: "autoembed_index",
                path: "embedding",
                queryVector: queryEmbedding,
                filter: {
                    meeting: meetingObjectId,
                },
                numCandidates: 100,
                limit,
            },
        },
        {
            $addFields: {
                score: {
                    $meta: "vectorSearchScore",
                },
            },
        },
        {
            $match: {
                score: { $gte: minScore },
            },
        },
    ]);

    return result;
};

export default semanticSearch;