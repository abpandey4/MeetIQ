import { 
  useGetUserDashboardQuery, 
  useCreateInstantMeetingMutation,
  useJoinMeetingMutation
} from "@/app/api/baseApi";
import StatsCard from "../components/dashboard/StatsCard";
import MeetingCard from "../components/dashboard/MeetingCard";
import AIDigest from "../components/dashboard/AIDigest";  
import { useNavigate } from "react-router";
import { useState } from "react";


import {
    CalendarDays,
    Video,
    CheckCircle2,
    Clock,
    RefreshCw,
    Link2
} from "lucide-react";

import LoadingSpinner from "@/components/ui/LoadingSpinner";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button.custom";

export default function Dashboard(){

  const navigate = useNavigate();

  const [showJoinForm, setShowJoinForm] = useState(false);
  const [meetingInput, setMeetingInput] = useState("");
  const [meetingPassword, setMeetingPassword] = useState("");
  const [joinError, setJoinError] = useState("");

  const [joinMeeting, { isLoading: isJoining }] = useJoinMeetingMutation();

  const [ createInstantMeeting, { isLoading: isStartingMeeting }] = useCreateInstantMeetingMutation();

  const{
    data: dashboardResponse,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetUserDashboardQuery();

  const dashboard = dashboardResponse?.data;

  const handleStartMeeting = async() =>{
    try {
      const response = await createInstantMeeting().unwrap();

      const meeting = response.data.meeting;

      navigate(`/meetings/${meeting.meetingId}/room`,{
        state: {meetingPassword: response.data.meetingPassword}
      })
    } catch (error) {
      console.error("Failed to start instant meeting:", error);
    };
  };

  const handleJoinMeeting = async () => {
    setJoinError("");

    const input = meetingInput.trim();
    const password = meetingPassword.trim();

    if (!input || !password) {
        setJoinError("Please enter the meeting link or ID and password.");
        return;
    }

    let meetingId = input;

    if (input.startsWith("http://") || input.startsWith("https://")) {
        try {
            const url = new URL(input);
            const match = url.pathname.match(
                /\/meetings\/([^/]+)\/room\/?$/
            );

            if (!match) {
                setJoinError("Invalid meeting link.");
                return;
            }

            meetingId = match[1];
        } catch {
            setJoinError("Invalid meeting link.");
            return;
        }
    }

    try {
        await joinMeeting({
            meetingId,
            password,
        }).unwrap();

        navigate(`/meetings/${meetingId}/room`, {
            state: { meetingAuthorized: true },
        });

    } catch (error) {
        console.error("Failed to join meeting:", error);
        setJoinError("Unable to join. Check the meeting ID and password.");
    }
  };

  if(isLoading){
    return <LoadingSpinner label="Loading your dashboard..."/>
  }

  if(isError || !dashboard){
    return(
      <ErrorState
          title="Unable to load dashboard"
          message="We could'nt retrieve your dashboard information"
          onRetry={refetch}
          retryLabel="Retry"
      />
    );
  }

  const { user, meetingStats, upcomingMeetings } = dashboard;

  return(
    <div className="space-y-8">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Welcome Back, {user.name}!
          </h1>

          <p className="mt-2 text-muted-foreground">
            Here's what's happening with your meetings
          </p>

        </div> 

        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={handleStartMeeting}
            disabled={isStartingMeeting}
          >
            <Video size={16} className="mr-2"/>
            {isStartingMeeting ? "Starting Meeting..." : "Start Meeting"}
          </Button>


          <Button
          variant="outline"
          onClick={refetch}
          disabled={isFetching}
        >
          <RefreshCw
            size={16}
            className={`mr-2 ${isFetching ? "animate-spin": ""}`}
          />
          Refresh
          </Button>

          <Button
              variant="outline"
              onClick={() => setShowJoinForm((previous) => !previous)}
          >
              <Link2 size={16} className="mr-2" />
              Join Meeting
          </Button>

        </div>  
      </section>

      {showJoinForm && (
          <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <div className="mb-5">
                  <h2 className="text-lg font-semibold text-foreground">
                      Join a Meeting
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                      Enter the meeting invitation link or meeting ID and password.
                  </p>
              </div>

              <div className="space-y-4">
                  <div>
                      <label className="mb-2 block text-sm font-medium">
                          Meeting Link or ID
                      </label>
                      <input
                          type="text"
                          value={meetingInput}
                          onChange={(e) => setMeetingInput(e.target.value)}
                          placeholder="Paste meeting link or enter meeting ID"
                          className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                      />
                  </div>

                  <div>
                      <label className="mb-2 block text-sm font-medium">
                          Meeting Password
                      </label>
                      <input
                          type="password"
                          value={meetingPassword}
                          onChange={(e) => setMeetingPassword(e.target.value)}
                          placeholder="Enter meeting password"
                          className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                      />
                  </div>

                  {joinError && (
                      <p className="text-sm text-destructive">
                          {joinError}
                      </p>
                  )}

                  <div className="flex gap-3">
                      <Button
                          onClick={handleJoinMeeting}
                          disabled={isJoining}
                      >
                          {isJoining ? "Joining..." : "Join Meeting"}
                      </Button>

                      <Button
                          variant="outline"
                          onClick={() => {
                              setShowJoinForm(false);
                              setJoinError("");
                          }}
                      >
                          Cancel
                      </Button>
                  </div>
              </div>
          </section>
      )}

      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          Meeting Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatsCard
              title="Total Meetings"
              value={meetingStats.total}
              description="All your meetings"
              icon={Video}
              iconColor="bg-indigo-100 text-indigo-600"
          />

          <StatsCard
              title="Scheduled"
              value={meetingStats.scheduled}
              description="Scheduled meetings"
              icon={CalendarDays}
              iconColor="bg-blue-100 text-blue-600"
          />

          <StatsCard
              title="Live Meetings"
              value={meetingStats.live}
              description="Currently active"
              icon={Clock}
              iconColor="bg-green-100 text-green-600"
          />

          <StatsCard
              title="Completed"
              value={meetingStats.completed}
              description="Successfully Completed"
              icon={CheckCircle2}
              iconColor="bg-purple-100 text-purple-600"
          />

        </div>
      </section>

      <section>
        <AIDigest/>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Upcoming Meetings</h2>

            <p className="mt-1 text-sm text-muted-foreground">Your next scheduled meetings</p>
          </div>

          <span className="text-sm text-muted-foreground">
            {upcomingMeetings.length}meetings
          </span>
        </div>

        {upcomingMeetings.length === 0 ? (

          <EmptyState
              title="No upcoming meetings"
              description="Your upcoming meetings will appear here."
          />
        ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                
                {upcomingMeetings.map((meeting)=>(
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
