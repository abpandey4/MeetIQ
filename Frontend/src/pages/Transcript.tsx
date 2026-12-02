import { FileText, Clock, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router";
import { useGetUserTranscriptsQuery } from "../app/api/baseApi";

const Transcripts = () => {
    const navigate = useNavigate();

    const {
        data: response,
        isLoading,
        isError,
        refetch,
    } = useGetUserTranscriptsQuery();

    const transcripts = response?.data ?? [];

    if (isLoading) {
        return (
            <div className="p-8 text-center text-slate-500">
                Loading transcripts...
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-8 text-center">
                <p className="text-red-500 mb-3">
                    Failed to load transcripts.
                </p>
                <button
                    onClick={() => refetch()}
                    className="text-indigo-600 hover:text-indigo-700 font-medium"
                >
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6 md:p-8">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-semibold text-slate-900">
                    Saved Transcripts
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Access transcripts from your previous meetings.
                </p>
            </div>

            {/* Transcript Count */}
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3">
                    <FileText className="h-6 w-6 text-indigo-600" />
                </div>

                <div>
                    <p className="text-sm text-slate-500">
                        Total transcripts
                    </p>
                    <p className="text-xl font-semibold text-slate-900">
                        {transcripts.length}
                    </p>
                </div>
            </div>

            {/* Empty State */}
            {transcripts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <FileText className="mx-auto h-12 w-12 text-slate-400" />

                    <h2 className="mt-4 text-lg font-semibold text-slate-800">
                        No transcripts yet
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Your saved meeting transcripts will appear here.
                    </p>
                </div>
            ) : (
                /* Transcript List */
                <div className="grid gap-4">
                    {transcripts.map((transcript) => (
                        <div
                            key={transcript._id}
                            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md sm:flex-row sm:items-center"
                        >
                            <div className="flex items-start gap-4">
                                <div className="rounded-xl bg-indigo-50 p-3">
                                    <FileText className="h-6 w-6 text-indigo-600" />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-slate-900">
                                        {transcript.meeting?.title ?? "Untitled Meeting"}
                                    </h2>

                                    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                                        <span className="flex items-center gap-1">
                                            <Clock className="h-4 w-4" />
                                            {transcript.createdAt
                                                ? new Date(transcript.createdAt).toLocaleDateString()
                                                : "Date unavailable"}
                                        </span>

                                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">
                                            {transcript.language || "Unknown language"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() =>
                                    navigate(`/transcripts/${transcript.meeting._id}`)
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
                            >
                                View Transcript
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Transcripts;