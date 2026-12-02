import type {Meeting} from "./meeting.types";

export interface MeetingSummary{
    _id: string;
    meeting: Pick<Meeting, "_id" | "title" | "scheduledAt">;
    transcript: string;
    overview: string;
    keyPoints: string[];
    decisions: string[];
    actionItems: string[];
    createdAt?: string;
    updatedAt?: string;
}