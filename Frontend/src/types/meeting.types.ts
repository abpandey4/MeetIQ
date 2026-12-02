export type meetingStatus = 
    | "scheduled"
    | "live"
    | "completed"
    | "cancelled"

export interface Meeting{
    _id: string;
    title: string;
    description?: string;
    host: string;
    participants: string[];
    scheduledAt: string;
    status: meetingStatus;
    meetingId: string;
    meetingPassword: string;
    meetingLink: string;
    createdAt: string;
    updatedAt: string;
}

export interface ApiResponse<T>{
    statusCode: Number;
    data: T;
    message: string;
    success: boolean;
}

