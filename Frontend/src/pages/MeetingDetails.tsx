import { useNavigate, useParams } from "react-router";
import { 
    useGetMeetingsByIdQuery, 
    useDeleteMeetingMutation,
    useUpdateMeetingStatusMutation
} from "@/app/api/baseApi";
import {
    ArrowLeft,
    CalendarDays,
    Clock,
    Users, 
    Pencil,
    Copy,
    ExternalLink,
    Trash2,
    Sparkles
} from "lucide-react";
import { useState } from "react";

import { useAppSelector } from "@/app/hooks";

export default function MeetingDetails(){
    const {meetingId} = useParams<{ meetingId: string }>();

    const{ meetingId: inviteMeetingId, meetingPassword } = useAppSelector(
        (state) => state.meetingInvite
    )
    const [passwordCopied, setPasswordCopied] = useState(false);
    const [invitationCopied, setInvitationCopied] = useState(false);

    const navigate = useNavigate();

    const{
        data,
        isLoading,
        isError
    } = useGetMeetingsByIdQuery(meetingId ?? "", {
        skip: !meetingId,
    });

    const[deleteMeeting, {isLoading: isDeleting}] = useDeleteMeetingMutation();

    const [updateMeetingStatus, {isLoading: isUpdatingStatus}] = useUpdateMeetingStatusMutation();

    const meeting = data?.data;

    if(isLoading){
        return(
            <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-muted-foreground">Loading meeting details...</p>
            </div>
        )
    }

    if(isError || !meeting){
        return(
            <div className="rounded-xl border border-border bg-card p-6 text-center">
                <p className="text-destructive">Unable to load meeting details.</p>

                <button 
                    onClick={()=> navigate("/meetings")}
                    className="mt-3 text-sm font-medium text-primary hover:underline"
                >
                    Back to Meetings
                </button>

            </div>
        )
    }

    const meetingDate = new Date(meeting.scheduledAt);

    const formattedDate = meetingDate.toLocaleDateString("en-IN",{
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const formattedTime = meetingDate.toLocaleTimeString("en-IN",{
        hour: "2-digit",
        minute: "2-digit"
    });

    const statusStyles = {
        scheduled: "bg-blue-100 text-blue-700",
        live: "bg-green-100 text-green-700",
        completed: "bg-gray-100 text-gray-700",
        cancelled: "bg-red-100 text-red-700"
    };

    const copyMeetingLink = async()=>{
        try{
            await navigator.clipboard.writeText(meeting.meetingLink);
        }catch{
            console.error("Unable to copy meeting link.")
        }
    };

    const copyMeetingPassword = async () => {
        if (!meetingPassword || inviteMeetingId !== meeting.meetingId) {
            return;
        }

        await navigator.clipboard.writeText(meetingPassword);

        setPasswordCopied(true);
        setTimeout(() => setPasswordCopied(false), 2000);
    };

    const copyFullInvitation = async () => {
        if (!meetingPassword || inviteMeetingId !== meeting.meetingId) {
            return;
        }

        const invitation = `You're invited to join my MeetIQ meeting!

    Meeting: ${meeting.title}
    Meeting Link: ${meeting.meetingLink}
    Meeting Password: ${meetingPassword}`;

        await navigator.clipboard.writeText(invitation);

        setInvitationCopied(true);
        setTimeout(() => setInvitationCopied(false), 2000);
    };

    const handleDeleteMeeting = async()=>{
        const confirmed = window.confirm("Are you sure you want to delete this meeting? this action cannot be undone");

        if(!confirmed) return;

        try {
            await deleteMeeting(meeting._id).unwrap();

            navigate("/meetings");
        } catch (error) {
            console.error("Failed to delete meeting:", error);
            alert("Failed to delete meeting. Please try again");
        }
    }

    const handleStatusChange = async(status: "live" | "completed" | "cancelled") =>{

        if(status === "live"){
            const scheduledTime = new Date(meeting.scheduledAt);
            const currentTime = new Date();

            if(currentTime < scheduledTime){
                const formattedTime = scheduledTime.toLocaleString([],{
                    dateStyle: "medium",
                    timeStyle: "short"
                });

                const confirmed = window.confirm(`This meeting is schdeuled to start at ${formattedTime}.\n\n Are u sure u want to start it early?`);
                
                if(!confirmed){
                    return
                }
            }
        }

        try {
            const response = await updateMeetingStatus({
                meetingId: meeting._id,
                status,
            }).unwrap();

            console.log("Status updated successfull:", response);

            if(status === "live"){
                navigate(`/meetings/${meeting.meetingId}/room`);
            }
        } catch (error) {
            console.error("Status update failed:", error);
            
        }
    }

    return(
         <div className="mx-auto max-w-4xl space-y-6">

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <button
                        onClick={() => navigate("/meetings")}
                        className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft size={16} />
                        Back to Meetings
                    </button>

                    <h1 className="text-2xl font-semibold tracking-tight">
                        Meeting Details
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        View meeting information and manage your meeting.
                    </p>
                </div>

                <button
                    onClick={() => navigate(`/meetings/${meeting._id}/edit`)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                    <Pencil size={16} />
                    Edit Meeting
                </button>

                <button
                    onClick={() => navigate(`/meetings/${meeting._id}/summary`)}
                    className="inline-flex items-center justify-centergap-2 rounded-lg border border-primary/30 px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
                >
                    <Sparkles size={16}/>
                    View Summary
                </button>

                <button 
                    onClick={handleDeleteMeeting}
                    disabled={isDeleting}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Trash2 size={16}/>
                    {isDeleting ? "Deleting...": "Delete Meeting"}
                </button>

            </div>

            {/* Meeting Information */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">

                <div className="flex flex-wrap items-start justify-between gap-4">

                    <div>
                        <h2 className="text-xl font-semibold">
                            {meeting.title}
                        </h2>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {meeting.description || "No description provided"}
                        </p>
                    </div>

                    <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[meeting.status]}`}
                    >
                        {meeting.status}
                    </span>

                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-5">
                    {meeting.status === "scheduled" && (
                        <>
                            <button
                                onClick={()=> handleStatusChange("live")} 
                                disabled={isUpdatingStatus}
                                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60"
                            >
                                Start Meeting
                            </button>

                            <button
                                onClick={() => handleStatusChange("cancelled")}
                                disabled={isUpdatingStatus}
                                className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-500/10 disabled:opacity-60"
                            >
                                Cancel Meeting
                            </button>

                        </>
                    )}

                    {meeting.status === "live" && (
                        <button
                            onClick={() => handleStatusChange("completed")}
                            disabled={isUpdatingStatus}
                            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
                        >
                            Complete Meeting
                        </button>
                    )}

                    {isUpdatingStatus && (
                        <span className="self-center text-sm text-muted-foreground">
                            Updating status...
                        </span>
                    )}

                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">

                    

                    {/* Date */}
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <CalendarDays size={20} />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Meeting Date
                            </p>

                            <p className="mt-1 font-medium">
                                {formattedDate}
                            </p>
                        </div>
                    </div>

                    {/* Time */}
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <Clock size={20} />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Meeting Time
                            </p>

                            <p className="mt-1 font-medium">
                                {formattedTime}
                            </p>
                        </div>
                    </div>

                    {/* Participants */}
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <Users size={20} />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Participants
                            </p>

                            <p className="mt-1 font-medium">
                                {meeting.participants.length} participants
                            </p>
                        </div>
                    </div>

                    {/* Meeting Status */}
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Meeting ID
                        </p>

                        <p className="mt-1 break-all font-medium">
                            {meeting.meetingId}
                        </p>
                    </div>

                </div>
            </div>

            {/* Meeting Link */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">

                <h3 className="font-semibold">
                    Meeting Link
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    Share this link with participants to join the meeting.
                </p>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">

                    <div className="flex min-w-0 flex-1 items-center rounded-lg border border-border bg-background px-3 py-2.5">
                        <span className="truncate text-sm text-muted-foreground">
                            {meeting.meetingLink}
                        </span>
                    </div>

                    <button
                        onClick={copyMeetingLink}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted"
                    >
                        <Copy size={16} />
                        Copy Link
                    </button>

                    <a
                        href={meeting.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                    >
                        <ExternalLink size={16} />
                        Open
                    </a>

                </div>


            </div>

            {/* Meeting Invitation */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">

                <h3 className="font-semibold">
                    Meeting Invitation
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    Share the meeting link and password with participants.
                </p>

                {meetingPassword && inviteMeetingId === meeting.meetingId ? (
                    <div className="mt-4 space-y-4">

                        <div>
                            <p className="mb-2 text-sm font-medium">
                                Meeting Password
                            </p>

                            <div className="flex items-center gap-3">
                                <div className="flex-1 rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
                                    {meetingPassword}
                                </div>

                                <button
                                    type="button"
                                    onClick={copyMeetingPassword}
                                    className="rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-muted"
                                >
                                    {passwordCopied ? "Copied!" : "Copy Password"}
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={copyFullInvitation}
                            className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            {invitationCopied ? "Invitation Copied!" : "Copy Full Invitation"}
                        </button>

                    </div>
                ) : (
                    <p className="mt-4 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
                        Meeting password is unavailable in this session.
                        It is only available immediately after meeting creation.
                    </p>
                )}

            </div>

        </div>
    )
}