import { Search as SearchIcon, Sparkles, ChevronDown } from "lucide-react";
import { 
    useGetMeetingsQuery,
    useSearchMeetingTranscriptMutation,
    useAskMeetingQuestionMutation
} from "@/app/api/baseApi";
import type { SemanticSearchResult } from "@/types/search.types";
import type { AskAIResponse } from "@/types/askAI.types";
import { useState } from "react";
import { trim } from "zod";

export default function Search() {

    const [selectedMeetingId, setSelectedMeetingId] = useState("");
    const [searchMeetingTranscript, { isLoading: isSearching }] = useSearchMeetingTranscriptMutation();
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResult, setSearchResult] = useState<SemanticSearchResult[]>([])
    const [hasSearched, setHasSearched ] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [resultLimit, setResultLimit] = useState(5);
    const [minRelevance, setMinRelevance] = useState(0);
    const [askAIQuestion, setAskAIQuestion] = useState("");
    const [askAIResult, setAskAIResult ] = useState<AskAIResponse | null>(null);
    const [askAIError, setAskAIError] = useState<string | null>(null);

    const [ askMeetingQuestion, { isLoading: isAskingAI } ] = useAskMeetingQuestionMutation();

    const { data: meetingsResponse, isLoading: isLoadingMeetings } = useGetMeetingsQuery();
        
    
    const meetings = meetingsResponse?.data ?? [];

    const handleSearch = async () => {
        if (!selectedMeetingId || !searchQuery.trim()) return;

        setHasSearched(true);
        setSearchResult([]);
        setSearchError(null);


        try {
            const response = await searchMeetingTranscript({
                meetingId: selectedMeetingId,
                query: searchQuery.trim(),
                limit: resultLimit,
                minScore: minRelevance
            }).unwrap();

            setSearchResult(response.data ?? []);

            console.log("Semantic search results:", response);
        } catch (error) {
            console.error("Semantic search failed:", error);
            setSearchError("Failed to search meeting transcripts. Please try again");
        }
    };

    const handleAskAI = async() =>{
        if(!selectedMeetingId || !askAIQuestion.trim()) return;

        setAskAIResult(null);
        setAskAIError(null);

        try {
            const response = await askMeetingQuestion({
                meetingId: selectedMeetingId,
                question: askAIQuestion.trim(),
            }).unwrap();

            setAskAIResult(response.data);

            console.log("Ask AI Response:", response);
        } catch (error) {
            console.error("Ask AI Failed:", error);
            setAskAIError("Failed to generate an answer. Please try again");
        }
    };

    

    return (
        <div className="space-y-6">

            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Search & Ask AI
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    Search across your meetings or ask AI questions about them.
                </p>
            </div>

            {/* Semantic Search Section */}
            <div className="rounded-2xl border bg-card p-5 shadow-sm">
                <div className="space-y-4">

                    {/* Meeting Selector */}
                    <div>
                        <label
                            htmlFor="meeting-selector"
                            className="mb-2 block text-sm font-medium"
                        >
                            Select meeting
                        </label>

                        <div className="relative">
                            <select
                                id="meeting-selector"
                                value={selectedMeetingId}
                                onChange={(e) => {
                                    setSelectedMeetingId(e.target.value);
                                    setSearchResult([]);
                                    setHasSearched(false);
                                    setSearchError(null);

                                    setAskAIQuestion("");
                                    setAskAIResult(null);
                                    setAskAIError(null);
                                }}
                                disabled={isLoadingMeetings}
                                className="w-full appearance-none rounded-xl border bg-background px-4 py-3 pr-10 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                            >
                                <option value="">
                                    {isLoadingMeetings
                                        ? "Loading meetings..."
                                        : "Choose a meeting"}
                                </option>

                                {meetings.map((meeting) => (
                                    <option
                                        key={meeting._id}
                                        value={meeting._id}
                                    >
                                        {meeting.title}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown
                                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                            />
                        </div>

                        <p className="mt-2 text-xs text-red-500">
                            Selected Meeting ID: {selectedMeetingId || "NOT SELECTED"}
                        </p>
                    </div>

                    

                    {/* Search Input */}
                    <div>
                        <label
                            htmlFor="semantic-search"
                            className="mb-2 block text-sm font-medium"
                        >
                            Search meeting
                        </label>

                        <div className="flex items-center gap-3 rounded-xl border bg-background px-4 py-3">
                            <SearchIcon className="h-5 w-5 shrink-0 text-muted-foreground" />

                            <input
                                id="semantic-search"
                                type="text"
                                placeholder="Search meeting transcripts..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                            />
                        </div>

                        <p className="mt-3 text-xs text-muted-foreground">
                            Search discussions, decisions and topics within a meeting.
                        </p>

                        {!selectedMeetingId && (
                            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                                Select a meeting above to start searching its transcript.
                            </p>
                        )}

                        {/* Search Filters */}
                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

                            {/* Result Limit */}
                            <div>
                                <label
                                    htmlFor="result-limit"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Number of results
                                </label>

                                <select
                                    id="result-limit"
                                    value={resultLimit}
                                    onChange={(e) => setResultLimit(Number(e.target.value))}
                                    className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                                >
                                    {[3, 5, 10, 15, 20].map((value) => (
                                        <option key={value} value={value}>
                                            {value} results
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Minimum Relevance */}
                            <div>
                                <label
                                    htmlFor="min-relevance"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Minimum relevance ({(minRelevance * 100).toFixed(0)}%)
                                </label>

                                <input
                                    id="min-relevance"
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.05"
                                    value={minRelevance}
                                    onChange={(e) => setMinRelevance(Number(e.target.value))}
                                    className="w-full accent-indigo-600"
                                />

                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>0%</span>
                                    <span>50%</span>
                                    <span>100%</span>
                                </div>
                            </div>

                        </div>

                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={handleSearch}
                                disabled={!selectedMeetingId || !searchQuery.trim() || isSearching}
                                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <SearchIcon className="h-4 w-4" />
                                {isSearching ? "Searching..." : "Search"}
                            </button>

                        </div>
                    </div>
                </div>
            </div>

            {/* Ask AI Section */}
            <div className="rounded-2xl border bg-card p-6 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                        <Sparkles className="h-5 w-5" />
                    </div>
                

                    {/* Search Results */}
                    {searchResult.length > 0 && (
                        <div className="rounded-2xl border bg-card p-5 shadow-sm">
                            <div className="mb-4">
                                <h2 className="text-lg font-semibold">
                                    Search Results
                                </h2>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Results for "{searchQuery}"
                                </p>

                                <p className="text-sm text-muted-foreground">
                                    Found {searchResult.length} relevant transcript segments.
                                </p>
                            </div>

                            {/* Search Loading State */}
                            {isSearching && (
                                <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
                                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />

                                    <p className="mt-4 text-sm text-muted-foreground">
                                        Searching meeting transcripts...
                                    </p>
                                </div>
                            )}

                            <div className="space-y-4">
                                {searchResult.map((result) => (
                                    <div
                                        key={result._id}
                                        className="rounded-xl border bg-background p-4"
                                    >
                                        <p className="text-sm leading-6">
                                            {result.text}
                                        </p>

                                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                            <span>
                                                Chunk #{result.chunkIndex}
                                            </span>

                                            {result.start !== undefined && (
                                                <span>
                                                    Start: {Math.floor(result.start)}s
                                                </span>
                                            )}

                                            <span>
                                                Relevance: {(result.score * 100).toFixed(1)}%
                                                {/* We'll verify score interpretation later. */}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Empty Search Results */}
                    {hasSearched && searchResult.length === 0 && !isSearching && (
                    <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
                        <SearchIcon className="mx-auto h-10 w-10 text-muted-foreground" />

                        <h3 className="mt-3 font-semibold">
                            No results found
                        </h3>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Try different keywords or search another meeting.
                        </p>
                    </div>
                )}

                    <div>
                        <h2 className="font-semibold">
                            Ask AI
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Get insights from your meeting conversations.
                        </p>
                    </div>
                </div>

                <div className="mt-5">
                    <textarea
                        value={askAIQuestion}
                        onChange={(e) => {
                            setAskAIQuestion(e.target.value);
                            setAskAIResult(null);
                            setAskAIError(null);
                        }}
                        placeholder="Ask a question about this meeting..."
                        rows={3}
                        disabled={!selectedMeetingId || isAskingAI}
                        className="w-full resize-none rounded-xl border bg-background px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/20"
                    />
                </div>

                

                {/* Ask AI Error */}
                {askAIError && (
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                        {askAIError}
                    </div>
                )}
                    
                <div className="mt-4 flex justify-end">
                    <button
                        onClick={handleAskAI}
                        disabled={!selectedMeetingId || !askAIQuestion.trim() || isAskingAI}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Sparkles className="h-4 w-4" />
                        {isAskingAI ? "Thinking..." : "Ask AI"}
                    </button>
                </div>

                {/* Ask AI Loading State */}
                {isAskingAI && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl border bg-background p-4">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />

                        <p className="text-sm text-muted-foreground">
                            AI is analyzing your meeting transcript...
                        </p>
                    </div>
                )}

                {askAIResult && (
                    <div className="mt-6 rounded-2xl border bg-background p-5">
                        <div className="mb-3 flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />

                            <h3 className="font-semibold">
                                AI Answer
                            </h3>
                        </div>

                        <div
                            className={`rounded-xl p-4 text-sm leading-7 ${
                                askAIResult.answerFound
                                    ? "bg-indigo-50 dark:bg-indigo-500/10"
                                    : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                            }`}
                        >
                            <p className="whitespace-pre-wrap text-sm leading-7">
                                {askAIResult.answer}
                            </p>
                        </div>

                        {askAIResult.sources.length > 0 && (
                            <div className="mt-6 border-t pt-4">
                                <h4 className="mb-3 text-sm font-semibold">
                                    Sources
                                </h4>

                                <div className="space-y-3">
                                    {askAIResult.sources.map((source) => (
                                        <div
                                            key={source.sourceId}
                                            className="rounded-xl border bg-card p-4"
                                        >
                                            <p className="text-sm leading-6 text-muted-foreground">
                                                {source.text}
                                            </p>

                                            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                                <span>
                                                    Chunk #{source.chunkIndex}
                                                </span>

                                                {source.start !== undefined && (
                                                    <span>
                                                        Start: {Math.floor(source.start)}s
                                                    </span>
                                                )}

                                                {source.score !== undefined && (
                                                    <span>
                                                        Relevance: {(source.score * 100).toFixed(1)}%
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                    </div>
                )}
 
            </div>

        </div>
    );
  
}