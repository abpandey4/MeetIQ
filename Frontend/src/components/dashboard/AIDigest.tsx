import { useGetLatestMeetingSummaryQuery } from '@/app/api/baseApi';
import { 
    CalendarDays,
    Sparkles,
    Lightbulb,
    CheckCircle2,
    ListTodo,
    FileText
} from "lucide-react";

export default function AIDigest(){

    const { data, isLoading, isError } = useGetLatestMeetingSummaryQuery();

    const summary = data?. data;

    if(isLoading){
        return(
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <p className="text-sm text-muted-foreground">Loading AI Digest....</p>
            </div>
        );
    }

    if(isError){
        return(
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <h3 className="font-semibold text-card-foreground">Unable to load AI Digest</h3>
                <p className="mt-2 text-sm text-muted-foreground">Please try again later</p>
            </div>
        );
    }

    if(!summary){
        return(
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center gap-2">
                    <Sparkles className="text-primary" size={20}/>
                    <h3 className="font-semibold text-card-foreground">AI Meeting Digest</h3>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                    Your AI-generated meeting summaries will appear here once a meeting has been summarized
                </p>
            </div>
        );
    }

    const meetingDate = new Date(summary.meeting.scheduledAt).toLocaleDateString("en-IN",{
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    return(
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2">
                <Sparkles className="text-primary" size={22}/>

                <h2 className="text-lg font-semibold text-card-foreground">
                    AI Meeting Digest
                </h2>
            </div>

            <div className="mt-4 border-b border-border pb-4">
                <h3 className="font-semibold text-card-foreground">{summary.meeting.title}</h3>
                <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarDays size={16}/>
                    <span>{meetingDate}</span>
                </div>

            </div>

            <div className="mt-5">
                <div className="flex items-center gap-2">
                    <FileText size={18} className="text-primary"/>

                    <h3 className="font-semibold text-card-foreground">Overview</h3>
                </div>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">{summary.overview}</p>
            </div>

            <div className="mt-6">
                <div className="flex items-center gap-2">
                    <Lightbulb size={18} className="text-primary"/>

                    <h3 className="font-semibold text-card-foreground">Key Points</h3>
                </div>

                <ul className="mt-3 space-y-2">
                    {summary.keyPoints.map((point, index)=>(
                        <li 
                           key={index}
                           className="flex gap-2 text-sm text-muted-foreground"
                           >
                            <span className="text-primary">•</span>
                            {point}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="mt-6">

                <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-primary" />

                    <h3 className="font-semibold text-card-foreground">
                        Decisions
                    </h3>
                </div>

                <ul className="mt-3 space-y-2">

                    {summary.decisions.length > 0 ? (
                        summary.decisions.map((decision, index) => (
                            <li
                                key={index}
                                className="flex gap-2 text-sm text-muted-foreground"
                            >
                                <span className="text-primary">•</span>
                                {decision}
                            </li>
                        ))
                    ) : (
                        <li className="text-sm text-muted-foreground">
                            No decisions recorded.
                        </li>
                    )}

                </ul>

            </div>

            <div className="mt-6">

                <div className="flex items-center gap-2">
                    <ListTodo size={18} className="text-primary" />

                    <h3 className="font-semibold text-card-foreground">
                        Action Items
                    </h3>
                </div>

                <ul className="mt-3 space-y-2">

                    {summary.actionItems.length > 0 ? (
                        summary.actionItems.map((item, index) => (
                            <li
                                key={index}
                                className="flex gap-2 text-sm text-muted-foreground"
                            >
                                <span className="text-primary">•</span>
                                {item}
                            </li>
                        ))
                    ) : (
                        <li className="text-sm text-muted-foreground">
                            No action items recorded.
                        </li>
                    )}

                </ul>

            </div>

        </div>
    )
}
   