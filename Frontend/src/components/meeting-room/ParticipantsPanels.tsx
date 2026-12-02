import { Users, Mic, MicOff, Crown } from "lucide-react";

export interface Participant {
    uid: string | number;
    name: string;
    isHost?: boolean;
    isMicOn?: boolean;
    avatar?: string | null;
    isOnline?: boolean;
}

interface ParticipantsPanelProps {
    participants: Participant[];
}

export default function ParticipantsPanel({
    participants
}: ParticipantsPanelProps) {

    return (
        <div className="flex h-full flex-col border-l border-white/10 bg-gray-950 text-white">

            <div className="flex items-center gap-2 border-b border-white/10 p-4">
                <Users size={20} />
                <h2 className="font-semibold">Participants</h2>

                <span className="ml-auto rounded-full bg-indigo-600 px-2 py-1 text-xs">
                    {participants.length}
                </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">

                {participants.map((participant) => (

                    <div
                        key={participant.uid}
                        className="flex items-center gap-3 rounded-lg p-2 hover:bg-white/5"    
                    >
                        {participant.avatar ? (
                            <img
                                src={participant.avatar}
                                alt={participant.name}
                                className="h-9 w-9 rounded-full object-cover"
                            />
                        ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold">
                                {participant.name.charAt(0).toUpperCase()}
                            </div>
                        )}


                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                                {participant.name}
                            </p>

                            {participant.isHost && (
                                <span className="flex items-center gap-1 text-xs text-indigo-400">
                                    <Crown size={12} />
                                    Host
                                </span>
                            )}
                        </div>

                        {participant.isMicOn ? (
                            <Mic size={16} className="text-green-400" />
                        ) : (
                            <MicOff size={16} className="text-red-400" />
                        )}
                    </div>

                ))}

                {participants.length === 0 && (
                    <p className="py-6 text-center text-sm text-gray-400">
                        No participants yet
                    </p>
                )}

            </div>

        </div>
    );
}