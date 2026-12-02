import type { Meeting } from "./meeting.types";

export interface MeetingStats{
    total: number;
    scheduled: number;
    live: number;
    completed: number;
    cancelled: number;
}

export interface DashboardUser{
    id: string;
    name: string;
    email: string;
    role: "user" | "admin"
    status: "active" | "blocked";
    avatar: string;
}

export interface DashboardResponse{
    user: DashboardUser;
    meetingStats: MeetingStats;
    upcomingMeetings: Meeting[];
}