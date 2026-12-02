import { useState, type FormEvent, type ChangeEvent } from "react";
import { useNavigate, useParams } from "react-router";
import {
    useGetMeetingsByIdQuery,
    useUpdateMeetingMutation
} from "@/app/api/baseApi";

interface MeetingFormProps {
    meeting: {
        _id: string;
        title: string;
        description?: string;
        scheduledAt: string;
        meetingLink?: string;
    };
}

export default function EditMeeting() {
    const { meetingId } = useParams<{ meetingId: string }>();
    const navigate = useNavigate();

    const {
        data,
        isLoading,
        isError
    } = useGetMeetingsByIdQuery(meetingId ?? "", {
        skip: !meetingId
    });

    const meeting = data?.data;

    if (isLoading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-muted-foreground">
                    Loading meeting details...
                </p>
            </div>
        );
    }

    if (isError || !meeting) {
        return (
            <div className="rounded-xl border border-border bg-card p-6 text-center">
                <p className="text-destructive">
                    Unable to load meeting details.
                </p>

                <button
                    onClick={() => navigate("/meetings")}
                    className="mt-3 text-sm font-medium text-primary hover:underline"
                >
                    Back to Meetings
                </button>
            </div>
        );
    }

    return (
        <EditMeetingForm
            key={meeting._id}
            meeting={meeting}
        />
    );
}

function EditMeetingForm({ meeting }: MeetingFormProps) {
    const navigate = useNavigate();

    const [updateMeeting, { isLoading: isUpdating }] =
        useUpdateMeetingMutation();

    const [formData, setFormData] = useState(() => {
        const date = new Date(meeting.scheduledAt);

        const localDateTime = new Date(
            date.getTime() - date.getTimezoneOffset() * 60000
        )
            .toISOString()
            .slice(0, 16);

        return {
            title: meeting.title,
            description: meeting.description ?? "",
            scheduledAt: localDateTime,
            meetingLink: meeting.meetingLink ?? ""
        };
    });

    const [errorMessage, setErrorMessage] = useState("");

    const handleChange = (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setErrorMessage("");

        try {
            await updateMeeting({
                meetingId: meeting._id,
                title: formData.title.trim(),
                description: formData.description.trim(),
                scheduledAt: new Date(
                    formData.scheduledAt
                ).toISOString(),
                meetingLink: formData.meetingLink.trim()
            }).unwrap();

            navigate("/meetings");
        } catch {
            setErrorMessage(
                "Failed to update meeting. Please check your details and try again."
            );
        }
    };

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Edit Meeting
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    Update your meeting details.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm"
            >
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
                        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="description"
                        className="text-sm font-medium"
                    >
                        Description
                    </label>

                    <textarea
                        id="description"
                        name="description"
                        rows={4}
                        value={formData.description}
                        onChange={handleChange}
                        className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="scheduledAt"
                        className="text-sm font-medium"
                    >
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

                <div className="space-y-2">
                    <label
                        htmlFor="meetingLink"
                        className="text-sm font-medium"
                    >
                        Meeting Link
                    </label>

                    <input
                        id="meetingLink"
                        name="meetingLink"
                        type="url"
                        value={formData.meetingLink}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                    />
                </div>

                {errorMessage && (
                    <p className="text-sm text-destructive">
                        {errorMessage}
                    </p>
                )}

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
                        disabled={isUpdating}
                        className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isUpdating ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </form>
        </div>
    );
}