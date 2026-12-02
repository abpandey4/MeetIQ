import { FileText } from "lucide-react";


export interface TranscriptSegment{
    id: string;
    speaker: string;
    text: string;
    timestamp: number
}

interface TranscriptPanelProps{
    segments: TranscriptSegment[];
}

export default function TranscriptPanel({
    segments
}: TranscriptPanelProps){

    return(
         <div className="flex h-full flex-col border-l border-white/10 bg-gray-950 text-white">
            <div className="flex items-center gap-2 border-b border-white/10 p-4">
                <FileText size={20} />
                <h2 className="font-semibold">Live Transcript</h2>
                <span className="ml-auto rounded-full bg-red-500/20 px-2 py-1 text-xs text-red-400">
                    LIVE
                </span>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {segments.map((segment) => (
                    <div key={segment.id}>
                        <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-indigo-400">
                                {segment.speaker}
                            </span>

                            <span className="text-xs text-gray-500">
                                {segment.timestamp}
                            </span>
                        </div>

                        <p className="text-sm leading-relaxed text-gray-300">
                            {segment.text}
                        </p>
                    </div>
                ))}

                {segments.length === 0 && (
                    <p className="py-6 text-center text-sm text-gray-500">
                        Transcript will appear here when someone speaks.
                    </p>
                )}
            </div>
        </div>
    );
}