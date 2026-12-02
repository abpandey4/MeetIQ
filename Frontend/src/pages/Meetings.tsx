import { useGetMeetingsQuery } from "@/app/api/baseApi";
import MeetingCard from "@/components/dashboard/MeetingCard";
import { useState } from "react";
import { useNavigate } from "react-router";


export default function Meetings(){
    const {
        data,
        isLoading,
        isError,
        refetch
    } = useGetMeetingsQuery();

    type MeetingFilter = "all" | "upcoming" | "past"

    const [activeFilter, setActiveFilter] = useState<MeetingFilter>("all");

    const meetings = data?. data ?? [];

    const now = new Date();

    const navigate = useNavigate();

    const filteredMeetings = meetings.filter((meeting) => {

        const meetingDate = new Date(meeting.scheduledAt);

        switch(activeFilter){

            case "upcoming":
                return(
                    meeting.status === "live" || (meeting.status === "scheduled" && meetingDate >= now)
                );
            
            case "past":
                return(
                    meeting.status === "completed" || 
                    meeting.status === "cancelled" ||
                    meeting.status === "scheduled" && meetingDate < now
                );

                default:
                    return true;
        }
    });

    

    if(isLoading){
        return(
            <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-muted-foreground">Loading meetings....</p>
            </div>
        );
    }

    if(isError){
        return(
            <div className="rounded-xl border border-border bg-card p-6 text-center">
                <p className="text-destructive">Failed to load meetings.</p>

                <button
                    onClick={()=>refetch()}
                    className="mt-3 text-sm font-medium text-primary hover:underline"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return(
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-center sm:justify-between">

                <div>
                    <h1 className="2-xl font-semibold tracking-tight">My Meetings</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Manage and keep track of your meetings</p>
                </div>

                <button
                    type="button"
                    onClick={()=>navigate("/meetings/create")}
                    className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                    + Create Meeting
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-card p-5">
                    <p className="text-sm text-muted-foreground">Total Meetings</p>

                    <h2 className="mt-2 text-2xl font-smeibold">{meetings.length}</h2>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                    <p className="text-sm text-muted-foreground">Upcoming</p>
                    <h2 className="mt-2 text-2xl font-semibold">
                        {meetings.filter(
                            meeting=> meeting.status === "scheduled" &&
                            new Date(meeting.scheduledAt) >= new Date()
                        ).length}
                    </h2>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                    <p className="text-sm text-muted-foreground">Completed</p>
                    <h2 className="mt-2 text-2xl font-semibold">
                        {meetings.filter(
                            meeting=> meeting.status === "completed"
                        ).length}
                    </h2>
                </div>
            </div>
            

                <section className="w-full min-w-0 rounded-xl border border-border bg-card overflow-hidden">

                    <div className="border-b border-border p-5">
                       <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">
                                {activeFilter === "all"
                                    ? "All Meetings" : activeFilter === "upcoming"
                                    ? "Upcoming Meetings" : "Past Meetings"
                                }
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Your scheduled and previous meetings.
                            </p>
                        </div>

                        <div className="flex gap-2">
                            {(["all", "upcoming", "past"] as MeetingFilter[]).map(
                                (filter) =>(
                                    <button
                                        key={filter}
                                        onClick={()=> setActiveFilter(filter)}
                                        className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors ${
                                            activeFilter === filter
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-muted text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        {filter}
                                    </button>
                                )
                            )}

                        </div>

                       </div>
                    </div>

                    {filteredMeetings.length === 0 ?(
                        <div className="px-5 py-16 text-center">
                            <h3 className="text-lg font-medium">
                                No {activeFilter === "all" ? "" : activeFilter + " " }meetings found
                            </h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {activeFilter === "all"
                                    ? "Your meetings will appear here once you create one."
                                    : "There are no meetings in this category."
                                }
                            </p>

                        </div>
                    ):(
                        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 xl:grid-cols-3">
                            {filteredMeetings.map(meeting =>(
                                <MeetingCard
                                    key={meeting._id}
                                    meeting={meeting}
                                />
                            ))}

                        </div>
                    )}

                </section>   

        </div>
    )
}