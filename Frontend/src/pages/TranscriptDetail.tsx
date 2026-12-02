import { useParams, useNavigate } from "react-router";
import { useState } from "react";
import { 
    ArrowLeft, 
    Copy, 
    Check, 
    FileText, 
    CalendarDays 
} from "lucide-react";

import { useGetMeetingTranscriptQuery } from "../app/api/baseApi";

const TranscriptDetail = () => {
    const { meetingId } = useParams<{ meetingId: string }>();
    const navigate = useNavigate();

    const [copied, setCopied] = useState(false);

    const {
        data,
        isLoading,
        isError
    } = useGetMeetingTranscriptQuery(meetingId!, {skip: !meetingId});

    const transcript = data?.data;

    const handleCopy = async () => {
        if (!transcript?.text) return;

        await navigator.clipboard.writeText(transcript.text);

        setCopied(true);

        setTimeout(() => {
            setCopied(false);
        }, 2000);
    };

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <p className="text-gray-500 dark:text-gray-400">
                    Loading transcript...
                </p>
            </div>
        );
    }

    if (isError || !transcript) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
                <FileText size={42} className="text-gray-400" />

                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Transcript not found
                </h2>

                <p className="text-gray-500 dark:text-gray-400">
                    Unable to load this meeting's transcript.
                </p>

                <button
                    onClick={() => navigate("/transcripts")}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-white hover:bg-indigo-700"
                >
                    Back to Transcripts
                </button>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <button
                        onClick={() => navigate("/transcripts")}
                        className="mb-4 flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 dark:text-gray-400"
                    >
                        <ArrowLeft size={16} />
                        Back to Saved Transcripts
                    </button>

                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Meeting Transcript
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Complete transcript from your meeting.
                    </p>
                </div>

                <button
                    onClick={handleCopy}
                    className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
                >
                    {copied ? <Check size={17} /> : <Copy size={17} />}
                    {copied ? "Copied!" : "Copy Transcript"}
                </button>

            </div>

            {/* Meeting Information */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">

                <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-indigo-50 p-3 dark:bg-indigo-500/10">
                        <FileText className="text-indigo-600 dark:text-indigo-400" size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {transcript.meeting?.title || "Meeting"}
                        </h2>

                        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">

                            <span className="flex items-center gap-1.5">
                                <CalendarDays size={15} />
                                {new Date(transcript.createdAt).toLocaleDateString()}
                            </span>

                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs dark:bg-gray-800">
                                Language: {transcript.language || "Unknown"}
                            </span>

                        </div>
                    </div>
                </div>

            </div>

            {/* Transcript Content */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">

                <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-700">
                    <h2 className="font-semibold text-gray-900 dark:text-white">
                        Transcript
                    </h2>

                    <span className="text-xs text-gray-500 dark:text-gray-400">
                        {transcript.text?.trim().split(/\s+/).filter(Boolean).length || 0} words
                    </span>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-8 text-gray-700 dark:text-gray-300">
                    {transcript.text || "No transcript text available."}
                </p>

            </div>

        </div>
    );
};

export default TranscriptDetail;