import { useParams, useNavigate } from "react-router";

import {
    useGetMeetingSummaryQuery,
    useGenerateMeetingSummaryMutation,
} from "@/app/api/baseApi";

import {
    ArrowLeft,
    Sparkles,
    CalendarDays,
    ListChecks,
    Lightbulb,
    CheckCircle2,
    RefreshCw,
} from "lucide-react";

import { useState } from "react";

export default function MeetingSummary() {

    const { meetingId } = useParams<{ meetingId: string }>();

    const navigate = useNavigate();

    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
    } = useGetMeetingSummaryQuery(meetingId ?? "", {
        skip: !meetingId,
    });

    const [generateMeetingSummary,{ isLoading: isGenerating }] = useGenerateMeetingSummaryMutation();

    const [generationError, setGenerationError] = useState("");

    const summary = data?.data;

    const handleGenerateSummary = async() =>{
        if(!meetingId) return;

        try {
            setGenerationError("");

            await generateMeetingSummary(meetingId).unwrap();

            await refetch();
        } catch (error) {
            console.error("Summary generation failed:", error);
            setGenerationError("Unable to generatesummary. Please try again");
        }
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6">
           {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <button
                        onClick={() => navigate(`/meetings/${meetingId}`)}
                        className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft size={16} />
                        Back to Meeting
                    </button>

                    <div className="flex items-center gap-2">
                        <Sparkles className="text-primary" size={22} />

                        <h1 className="text-2xl font-semibold tracking-tight">
                            Meeting Summary
                        </h1>
                    </div>

                    <p className="mt-1 text-sm text-muted-foreground">
                        AI-generated insights, key points and decisions from your meeting.
                    </p>
                </div>

                <button
                    onClick={() => refetch()}
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="flex min-h-[250px] items-center justify-center">
                    <p className="text-sm text-muted-foreground">
                        Loading meeting summary...
                    </p>
                </div>
            )}

            {/* Summary Not Found */}
            {isError && (
                <div className="rounded-xl border border-border bg-card p-8 text-center shadow-sm">

                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Sparkles size={24} />
                    </div>

                    <h2 className="text-lg font-semibold">
                        No Summary Available
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Generate an AI summary to review the overview, key points,
                        decisions and action items from this meeting.
                    </p>

                    <button
                        onClick={handleGenerateSummary}
                        disabled={isGenerating}
                        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Sparkles size={16} />
                        {isGenerating ? "Generating Summary..." : "Generate Summary"}
                    </button>

                    {generationError && (
                        <p className="mt-3 text-sm text-destructive">
                            {generationError}
                        </p>
                    )}

                </div>
            )}

            {/* AI Overview */}
            {summary && (
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">

                    <div className="mb-4 flex items-center gap-3">

                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <Sparkles size={20} />
                        </div>

                        <div>
                            <h2 className="font-semibold">
                                AI Meeting Overview
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                An intelligent summary of your meeting.
                            </p>
                        </div>

                    </div>

                    <p className="text-sm leading-7 text-muted-foreground">
                        {summary.overview}
                    </p>

                </div>
            )}

            {/* Key Discussion Points */}
            {summary && (
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">

                    <div className="mb-5 flex items-center gap-3">

                        <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600">
                            <Lightbulb size={20} />
                        </div>

                        <div>
                            <h2 className="font-semibold">
                                Key Discussion Points
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Important topics discussed during the meeting.
                            </p>
                        </div>

                    </div>

                    {summary.keyPoints.length > 0 ? (
                        <ul className="space-y-3">
                            {summary.keyPoints.map((point, index) => (
                                <li
                                    key={index}
                                    className="flex items-start gap-3 text-sm leading-6"
                                >
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />

                                    <span className="text-muted-foreground">
                                        {point}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No key discussion points available.
                        </p>
                    )}

                </div>
            )}

            {/* Decisions Made */}
            {summary && (
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">

                    <div className="mb-5 flex items-center gap-3">

                        <div className="rounded-lg bg-green-500/10 p-2 text-green-600">
                            <CheckCircle2 size={20} />
                        </div>

                        <div>
                            <h2 className="font-semibold">
                                Decisions Made
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Important decisions agreed upon during the meeting.
                            </p>
                        </div>

                    </div>

                    {summary.decisions.length > 0 ? (
                        <ul className="space-y-3">
                            {summary.decisions.map((decision, index) => (
                                <li
                                    key={index}
                                    className="flex items-start gap-3 rounded-lg bg-muted/50 p-3 text-sm leading-6"
                                >
                                    <CheckCircle2
                                        size={17}
                                        className="mt-1 shrink-0 text-green-600"
                                    />

                                    <span className="text-muted-foreground">
                                        {decision}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No decisions recorded for this meeting.
                        </p>
                    )}

                </div>
            )}

            {/* Action Items */}
            {summary && (
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">

                    <div className="mb-5 flex items-center gap-3">

                        <div className="rounded-lg bg-orange-500/10 p-2 text-orange-600">
                            <ListChecks size={20} />
                        </div>

                        <div>
                            <h2 className="font-semibold">
                                Action Items
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Tasks identified during the meeting.
                            </p>
                        </div>

                        <span className="ml-auto rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                            {summary.actionItems.length} Tasks
                        </span>

                    </div>

                    {summary.actionItems.length > 0 ? (
                        <ul className="space-y-3">
                            {summary.actionItems.map((item, index) => (
                                <li
                                    key={index}
                                    className="flex items-start gap-3 rounded-lg border border-border p-3"
                                >
                                    <CheckCircle2
                                        size={18}
                                        className="mt-0.5 shrink-0 text-muted-foreground"
                                    />

                                    <span className="text-sm leading-6 text-muted-foreground">
                                        {item}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No action items identified in this meeting.
                        </p>
                    )}

                </div>
            )}
        </div>
    );
}