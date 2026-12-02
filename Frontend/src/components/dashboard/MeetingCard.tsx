import type { Meeting } from "@/types/meeting.types";
import { CalendarDays, Clock, Users, Pencil, Eye } from "lucide-react";
import { useNavigate } from "react-router";

interface MeetingCardProps{
    meeting: Meeting;
}

export default function MeetingCard({ meeting }: MeetingCardProps){

    const navigate = useNavigate();
    const meetingDate = new Date(meeting.scheduledAt);

    const formattedDate = meetingDate.toLocaleDateString("en-IN",{
        day: "numeric",
        month: "short",
        year: "numeric"

    });

    const formattedTime =  meetingDate.toLocaleTimeString("en-IN",{
        hour: "2-digit",
        minute: "2-digit"
    });

    const statusStyles = {
        scheduled: "bg-blue-100 text-blue-700",
        live: "bg-green-100 text-green-700",
        completed: "bg-gray-100 text-gray-700",
        cancelled: "bg-red-100 text-red-700",
    };

    return (
        <div className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm">

            <div className="flex items-start justify-between gap-3">

                <div>
                    <h3 className="font-semibold text-card-foreground">
                        {meeting.title}
                    </h3>

                    <p className="mt-1 text-sm text-muted-foreground">
                        {meeting.description || "No description provided"}
                    </p>
                </div>

                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[meeting.status]}`}>
                    {meeting.status}
                </span>

            </div>

            <div className="mt-5 flex-1 space-y-3 text-sm text-muted-foreground">

                <div className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    <span>{formattedDate}</span>
                </div>

                <div className="flex items-center gap-2">
                    <Clock size={16} />
                    <span>{formattedTime}</span>
                </div>

                <div className="flex items-center gap-2">
                    <Users size={16} />
                    <span>{meeting.participants.length} participants</span>
                </div>

            </div>

            <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-4">

                <button
                    onClick={() => navigate(`/meetings/${meeting._id}`)}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                    <Eye size={15} />
                    View Details
                </button>

                <button
                    onClick={() => navigate(`/meetings/${meeting._id}/edit`)}
                    className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                    <Pencil size={15} />
                    Edit Meeting
                </button>

            </div>

        </div>
    );
}
