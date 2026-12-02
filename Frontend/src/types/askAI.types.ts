export interface AskAIRequest {
    meetingId: string;
    question: string;
}

export interface AskAISource {
    sourceId: string;
    transcriptId: string;
    chunkIndex: number;
    text: string;
    score?: number;
    start?: number;
    end?: number;
}

export interface AskAIResponse {
    answer: string;
    answerFound: boolean;
    sources: AskAISource[];
}