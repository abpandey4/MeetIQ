import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement>{
    label?: string;
    error?: string;
}

export default function Input({
    label,
    error,
    id, 
    className="",
    ...props
}:InputProps){
    const inputId = id ?? props.name;

    return(
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} 
                className="mb-1.5 block-text-sm font-medium text-slate-700">
                    {label}
                </label>
            )}

            <input
                id={inputId}
                aria-invalid={Boolean(error)}
                aria-describedby={error && inputId ? `${inputId}-error`: undefined}
                className={`w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${
                        error ? "border-red-500 focus-visible:ring-red-500" : ""
                }${className}`}
                {...props}
      
            />

            {error && (
                <p id={inputId ? `${inputId}-error`: undefined}
                className="mt-1.5 text-sm text-red-600"
                role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

