import {useState} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useGetMeetingsQuery } from "@/app/api/baseApi";


export default function Calendar() {

    const { data, isLoading, isError } = useGetMeetingsQuery();

    const meetings = data?.data ?? [];

    const [currentDate, setCurrentDate] = useState(new Date());

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const today = new Date();

    const firstDay = new Date(year, month, 1);

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const startingDay = (firstDay.getDay() +6) %7;

    const calendarDays = [
        ...Array(startingDay).fill(null),
        ...Array.from({length: daysInMonth}, (_, index) => index+1),
    ];

    while(calendarDays.length % 7 !== 0){
        calendarDays.push(null);
    }

    const previousMonth = ()=>{ setCurrentDate(new Date(year, month -1, 1))};

    const nextMonth = ()=>{setCurrentDate(new Date(year, month +1, 1))};

    const goToToday = ()=>{setCurrentDate(new Date())};

    const getMeetingsForDay = (day: number) =>{
        return meetings.filter((meeting) =>{
            const meetingDate = new Date(meeting.scheduledAt);

            return(
                meetingDate.getFullYear() === year &&
                meetingDate.getMonth() === month &&
                meetingDate.getDate() === day
            )
        });
    };

    const isToday = (day: number)=>{
        return(
            today.getDate() === day &&
            today.getMonth() === month &&
            today.getFullYear() === year 
        )
    };

    if(isLoading){
        return(
            <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-muted-foreground">Loading calendar...</p>
            </div>
        )
    }

    if(isError){
        return(
            <div className="rounded-xl border border-border bg-card p-6 text-center">
                <p className="text-destructive">Failed to load Calendar meetings</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Calendar
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    View and manage your scheduled meetings.
                </p>
            </div>

            {/* Calendar Container */}
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">

                {/* Calendar Header */}
                <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">

                    <h2 className="text-lg font-semibold">
                        {currentDate.toLocaleDateString("en-IN", {
                            month: "long",
                            year: "numeric",
                        })}
                    </h2>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={goToToday}
                            className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
                        >
                            Today
                        </button>

                        <button
                            onClick={previousMonth}
                            aria-label="Previous month"
                            className="rounded-lg border border-border p-2 hover:bg-muted"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <button
                            onClick={nextMonth}
                            aria-label="Next month"
                            className="rounded-lg border border-border p-2 hover:bg-muted"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 border-b border-border bg-muted/30">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                        (day) => (
                            <div
                                key={day}
                                className="py-3 text-center text-xs font-semibold text-muted-foreground"
                            >
                                {day}
                            </div>
                        )
                    )}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7">
                    {calendarDays.map((day, index) => {
                        const dayMeetings = day
                            ? getMeetingsForDay(day)
                            : [];

                        return (
                            <div
                                key={index}
                                className="min-h-[110px] border-b border-r border-border p-2 sm:min-h-[140px] sm:p-3"
                            >
                                {day && (
                                    <>
                                        <span
                                            className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${
                                                isToday(day)
                                                    ? "bg-primary font-semibold text-primary-foreground"
                                                    : "text-foreground"
                                            }`}
                                        >
                                            {day}
                                        </span>

                                        <div className="mt-2 space-y-1">
                                            {dayMeetings.slice(0, 2).map(
                                                (meeting) => (
                                                    <div
                                                        key={meeting._id}
                                                        title={meeting.title}
                                                        className="truncate rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary"
                                                    >
                                                        {meeting.title}
                                                    </div>
                                                )
                                            )}

                                            {dayMeetings.length > 2 && (
                                                <p className="px-1 text-xs text-muted-foreground">
                                                    +{dayMeetings.length - 2} more
                                                </p>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

    
