import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { useCreateMeetingMutation } from "@/app/api/baseApi";

export default function CreateMeeting(){
    const navigate = useNavigate();

    const [createMeeting, { isLoading }] = useCreateMeetingMutation();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        scheduledAt: "",
        participants: "",
    });

    const [errorMessage, setErrorMessage] = useState("");

    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async(event: FormEvent<HTMLFormElement>) =>{
        event.preventDefault();
        setErrorMessage("");

        try {
            
            await createMeeting({
                title: formData.title.trim(),
                description: formData.description.trim(),
                scheduledAt: new Date(formData.scheduledAt).toISOString(),
                participants: formData.participants.trim(),

            }).unwrap();

            navigate("/meetings");
        } catch{
            setErrorMessage("Failed to create meeting. Please check your details and  try again")
        }
    };

    return(
         <div className="mx-auto max-w-2xl space-y-6">

            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Create Meeting
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Schedule a new meeting and invite participants.
                </p>
            </div>

            {/* Form */}
            <form
                onSubmit={handleSubmit}
                className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm"
            >
                {/* Meeting Title */}
                <div className="space-y-2">
                    <label htmlFor="title" className="text-sm font-medium">
                        Meeting Title *
                    </label>

                    <input
                        id="title"
                        name="title"
                        type="text"
                        required
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Enter meeting title"
                        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                    />
                </div>

                {/* Description */}
                <div className="space-y-2">
                    <label htmlFor="description" className="text-sm font-medium">
                        Description
                    </label>

                    <textarea
                        id="description"
                        name="description"
                        rows={4}
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe the purpose of this meeting"
                        className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                    />
                </div>

                {/* Date and Time */}
                <div className="space-y-2">
                    <label htmlFor="scheduledAt" className="text-sm font-medium">
                        Meeting Date & Time *
                    </label>

                    <input
                        id="scheduledAt"
                        name="scheduledAt"
                        type="datetime-local"
                        required
                        value={formData.scheduledAt}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                    />
                </div>

                {/* Participants */}
                <div className="space-y-2">
                    <label htmlFor="participants" className="text-sm font-medium">
                        Participants
                    </label>

                    <input
                        id="participants"
                        name="participants"
                        type="text"
                        value={formData.participants}
                        onChange={handleChange}
                        placeholder="Enter user IDs separated by commas"
                        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                    />

                    <p className="text-xs text-muted-foreground">
                        Add participant user IDs separated by commas.
                    </p>
                </div>

                {/* Error Message */}
                {errorMessage && (
                    <p className="text-sm text-destructive">
                        {errorMessage}
                    </p>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 border-t border-border pt-5">
                    <button
                        type="button"
                        onClick={() => navigate("/meetings")}
                        className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isLoading ? "Creating..." : "Create Meeting"}
                    </button>
                </div>
            </form>
        </div>
    )
}