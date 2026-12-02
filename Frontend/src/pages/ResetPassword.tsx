import { useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router";
import  { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useResetPasswordMutation } from "@/features/auth/authApi";

const resetPasswordSchema = z
    .object({
        newPassword: z
            .string()
            .min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword,{
        message: "Password do not match",
        path: ["confirmPassword"],
    });

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token");

    const [resetPassword, {isLoading}] = useResetPasswordMutation();

    const [successMessage, setSuccessMessage] = useState(" ");
    const [apiError, setApiError] = useState(" ");

    const{
        register,
        handleSubmit,
        formState: {errors},
    } = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordSchema),
    });

    const onSubmit = async(data: ResetPasswordFormData)=>{
        if(!token){
            setApiError("Invalid or missing password reset token");
            return; 
        }

        setApiError("");
        setSuccessMessage("");

        try {
            const response = await resetPassword({
                token, 
                newPassword: data.newPassword,
            }).unwrap();

            setSuccessMessage(response.message);

            setTimeout(()=>{
                navigate("/login");
            }, 2000);
        } catch (error: unknown) {
            const message = 
                typeof error === "object" &&
                error !== null &&
                "data" in error &&
                typeof error.data === "object" &&
                error.data !== null &&
                "message" in error.data ? String(error.data.message) : "Unable to reset password. Please try again";
            
  
            setApiError(message);
            
        }
    };

    if(!token){
        return(
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm text-center">
                    <h1 className="text-2xl font-semibold text-slate-900">
                        Invalid Reset Link
                    </h1>
                    <p className="mt-3 text-sm text-slate-500"> Your password reset link is invalid or missing its token </p>

                    <Link
                        to="/forgot-password"
                        className="mt-6 inline-block text-indigo-600 font-medium"
                    >
                        Request a new reset link
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-slate-200">

                <div className="text-center mb-8">
                    <h1 className="text-2xl font-semibold text-slate-900">
                        Reset Your Password
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Enter your new password below.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            New Password
                        </label>

                        <input
                            type="password"
                            {...register("newPassword")}
                            placeholder="Enter new password"
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />

                        {errors.newPassword && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.newPassword.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            {...register("confirmPassword")}
                            placeholder="Confirm new password"
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />

                        {errors.confirmPassword && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.confirmPassword.message}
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
                        {isLoading ? "Resetting..." : "Reset Password"}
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

export default ResetPassword;