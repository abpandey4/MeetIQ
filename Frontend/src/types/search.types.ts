export interface SemanticSearchResult{
    _id: string;
    meeting: string;
    transcript: string;
    chunkIndex: string;
    text: string;
    start?: number;
    end?: number;
    score: number;
}

export interface SemanticSearchRequest {
    meetingId: string;
    query: string;
}

