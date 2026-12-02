interface RetrievedChunk{
    _id: unknown;
    meeting: unknown;
    transcript: unknown;
    chunkIndex: number;
    text: string;
    start?: number;
    end?: number;
    score?: number;
}

const assembleContext = (chunks: RetrievedChunk[])=>{
    const context = chunks.map((chunk)=>({
        sourceId: String(chunk._id),
        transcriptId: String(chunk.transcript),
        chunkIndex: chunk.chunkIndex,
        text: chunk.text,
        start: chunk.start,
        end: chunk.end,
        score: chunk.score
    }));

    const contextText = context.map((chunk)=>
    `[Source: ${chunk.sourceId} | Chunk: ${chunk.chunkIndex}]\n${chunk.text}`).join("\n\n");

    return {context, contextText};
}

export default assembleContext;