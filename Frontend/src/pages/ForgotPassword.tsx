import { useState } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useForgotPasswordMutation } from "@/features/auth/authApi";


const forgotPasswordSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

const ForgotPassword = () => {
    const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

    const [successMessage, setSuccessMessage] = useState("");
    const [apiError, setApiError] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordSchema),
    });

    const onSubmit = async (data: ForgotPasswordFormData) => {
        setSuccessMessage("");
        setApiError("");

        try {
            const response = await forgotPassword(data).unwrap();
            setSuccessMessage(response.message);
        } catch (error: unknown) {
            const message =
                typeof error === "object" &&
                error !== null &&
                "data" in error &&
                typeof error.data === "object" &&
                error.data !== null &&
                "message" in error.data
                    ? String(error.data.message)
                    : "Unable to process your request. Please try again.";

            setApiError(message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-slate-200">

                <div className="text-center mb-8">
                    <h1 className="text-2xl font-semibold text-slate-900">
                        Forgot Password?
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Enter your registered email address and we'll send you a password reset link.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            {...register("email")}
                            placeholder="Enter your registered email"
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />

                        {errors.email && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    {apiError && (
                        <p className="text-sm text-red-600">
                            {apiError}
                        </p>
                    )}

                    {successMessage && (
                        <p className="text-sm text-green-600">
                            {successMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full rounded-lg bg-indigo-600 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {isLoading ? "Sending..." : "Send Reset Link"}
                    </button>

                </form>

                <div className="mt-6 text-center">
                    <Link
                        to="/login"
                        className="text-sm text-indigo-600 hover:text-indigo-700"
                    >
                        Back to Login
                    </Link>
                </div>

            </div>
        </div>
    );
};

export default ForgotPassword;