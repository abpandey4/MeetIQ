export interface ChatMessage{
    id: string;
    sender: string;
    message: string;
    timestamp: Date;
    isOwn: boolean;
}

import { useState } from "react";
import { Send } from "lucide-react";

interface ChatPanelProps{
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
}

export default function ChatPanel({
    messages,
    onSendMessage
}: ChatPanelProps){
    const[message, setMessage] = useState("");

    const handleSend =()=>{
        const trimmedMessage = message.trim();

        if(!trimmedMessage) return

        onSendMessage(trimmedMessage);
        setMessage("");
    };

    return (
        <div className="flex h-full flex-col border-l border-white/10 bg-gray-950 text-white">
            <div className="border-b border-white/10 p-4">
                <h2 className="font-semibold">Meeting Chat</h2>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((item) => (
                    <div
                        key={item.id}
                        className={`flex ${
                            item.isOwn ? "justify-end" : "justify-start"
                        }`}
                    >
                        <div className="max-w-[85%]">
                            {!item.isOwn && (
                                <p className="mb-1 text-xs text-gray-400">
                                    {item.sender}
                                </p>
                            )}

                            <div
                                className={`rounded-xl px-3 py-2 text-sm ${
                                    item.isOwn
                                        ? "bg-indigo-600 text-white"
                                        : "bg-white/10 text-gray-100"
                                }`}
                            >
                                {item.message}
                            </div>

                            <p className="mt-1 text-right text-[10px] text-gray-500">
                                {item.timestamp.toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit"
                                })}
                            </p>
                        </div>
                    </div>
                ))}

                {messages.length === 0 && (
                    <p className="py-6 text-center text-sm text-gray-500">
                        No messages yet. Start the conversation!
                    </p>
                )}
            </div>

            <div className="flex gap-2 border-t border-white/10 p-3">
                <input
                    type="text"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") handleSend();
                    }}
                    placeholder="Type a message..."
                    className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none placeholder:text-gray-500 focus:border-indigo-500"
                />

                <button
                    type="button"
                    onClick={handleSend}
                    disabled={!message.trim()}
                    className="rounded-lg bg-indigo-600 px-3 text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Send size={18} />
                </button>
            </div>
        </div>
    );

}