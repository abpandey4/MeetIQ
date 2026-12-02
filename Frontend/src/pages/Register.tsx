import { useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useRegisterMutation } from "@/features/auth/authApi";

export default function Register(){
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [validationError, setValidationError] = useState("");

    const [register, { isLoading }] = useRegisterMutation();
    const navigate = useNavigate();

    const handleSubmit = async(event: SyntheticEvent) =>{
        event.preventDefault();
        setValidationError("");

        if(!name.trim() || !email.trim() || !password){
            setValidationError("Please fill in all required fields");
            return;
        }

        if(password !== confirmPassword){
            setValidationError("Password does'nt match ");
            return;
        }

        try {
            await register({
                name: name.trim(),
                email: email.trim(),
                password,
            }).unwrap();

            navigate("/login", { replace: true });
        } catch (error) {
            const message = 
                typeof error === "object" &&
                error !== null &&
                "data" in error &&
                typeof error.data === "object" &&
                error.data !== null &&
                "message" in error.data &&
                typeof error.data.message === "string" 
                    ? error.data.message : "Registration failed. Please try again"
            
            setValidationError(message);
        }
    };

    return(
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
            <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 shadow-lg">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-primary">MeetIQ</h1>
                    <p className="mt-3 text-muted-foreground"> Create Your account to get started</p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                    <div>
                        <label 
                            htmlFor="name"
                            className="mb-2 block text-sm font-medium text-muted-foreground"
                        >
                                Full Name
                        </label>

                        <input
                            id="name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Enter your fullname"
                            required
                            className="w-full rounded-lg border border-border bg-input px-3 py-3 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible: ring-2 focus-visible: ring-ring"
                        />
                    </div>

                    <div>
                        <label 
                            htmlFor="emai"
                            className="mb-2 block text-sm font-medium text-muted-foreground"
                        >
                            Email
                        </label>

                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="Enter Your Email"
                            required
                            className="w-full rounded-lg border border-border bg-input px-3 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium text-muted-foreground"
                        >
                            Password
                        </label>

                        <input
                            id="password"
                            name="password"
                            type="password" 
                            autoComplete="new-password"
                            value={password}
                            onChange={(event)=> setPassword(event.target.value)}
                            placeholder="Create a password"
                            required
                            className="w-full rounded-lg border border-border bg-input px-3 py-3 text-sm text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring "                      
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="mb-2 block text-sm font-medium text-muted-foreground"
                        >
                            Confirm Password
                        </label>

                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            placeholder="Confirm Your password"
                            className="w-full rounded-lg border border-border bg-input px-3 py-3 text-sm text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>

                    {validationError && (
                        <p 
                            role="alert"
                            className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger"
                        >
                            {validationError}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isLoading ? "Creating account..." : "Create Account"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-muted-foreground"> 
                    Already have an account? {" "}
                    <Link
                        to="/login"
                        className="font-semibold text-primary hover:underline"
                    >
                        Sign In
                    </Link>
                </p>

                <p className="mt-5 text-center text-sm text-muted-foreground">
                    Your AI-powered meeting assistant
                </p>

            </div>

        </div>
    )
}