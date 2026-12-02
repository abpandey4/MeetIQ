import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

interface JoinMeetingFormProps {
    meetingTitle?: string;
    isJoining: boolean;
    error: string | null;
    onSubmit: (password: string) => void;
}

const JoinMeetingForm = ({
    meetingTitle,
    isJoining,
    error,
    onSubmit,
}: JoinMeetingFormProps) => {
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!password.trim()) return;

        onSubmit(password.trim());
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900">

                <div className="mb-6 flex justify-center">
                    <div className="rounded-2xl bg-indigo-100 p-4 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                        <LockKeyhole size={28} />
                    </div>
                </div>

                <div className="mb-8 text-center">
                    <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
                        Join Meeting
                    </h1>

                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {meetingTitle || "Enter the meeting password to continue."}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="meeting-password"
                            className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
                        >
                            Meeting Password
                        </label>

                        <div className="relative">
                            <input
                                id="meeting-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Enter meeting password"
                                disabled={isJoining}
                                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword((previous) => !previous)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="text-sm text-red-500">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isJoining || !password.trim()}
                        className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isJoining ? "Joining Meeting..." : "Join Meeting"}
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-slate-400">
                    Ask the meeting host for the password if you don't have it.
                </p>
            </div>
        </div>
    );
};

export default JoinMeetingForm;