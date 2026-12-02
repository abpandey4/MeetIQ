import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey) {
    throw new Error("RESEND_API_KEY is not configured");
}

const resend = new Resend(resendApiKey);

interface SendPasswordResetEmailParams {
    to: string;
    resetUrl: string;
}

const sendPasswordResetEmail = async ({
    to,
    resetUrl,
}: SendPasswordResetEmailParams): Promise<void> => {
    const { error } = await resend.emails.send({
        from: process.env.EMAIL_FROM || "MeetIQ <onboarding@resend.dev>",
        to: [to],
        subject: "Reset your MeetIQ password",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                <h2>Reset your MeetIQ password</h2>
                <p>We received a request to reset your password.</p>
                <p>Click the button below to choose a new password:</p>
                <a
                    href="${resetUrl}"
                    style="
                        display: inline-block;
                        padding: 12px 20px;
                        background-color: #6366F1;
                        color: #ffffff;
                        text-decoration: none;
                        border-radius: 8px;
                    "
                >
                    Reset Password
                </a>
                <p>If you didn't request a password reset, you can ignore this email.</p>
                <p>This link will expire shortly.</p>
            </div>
        `,
    });

    if (error) {
        console.error("Password reset email failed:", error.message);
        throw new Error("Unable to send password reset email");
    }
};

export default sendPasswordResetEmail;