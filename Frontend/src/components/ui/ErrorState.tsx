import { AlertCircle, RefreshCw } from "lucide-react";
import Button from "./Button.custom";

interface ErrorStateProps{
    title?: string;
    message: string;
    onRetry?: ()=> void;
    retryLabel?: string;
}

export default function ErrorState({
    title = "Something went wrong",
    message,
    onRetry,
    retryLabel = "Try again",
}: ErrorStateProps){
    return(
        <div 
           className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-card px-6py-10 text-center"
           role="alert"
        >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle size={24} aria-hidden="true"/>
            </div>

            <h2 className="text-lg font-semibold text-card-foreground">{title}</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{message}</p>

            { onRetry && (
                <Button
                    type="button"
                    variant="outline"
                    className="mt-5"
                    onClick={onRetry}
                >
                    <RefreshCw size={16} aria-hidden="true"/>
                    {retryLabel}
                </Button>
            )}

        </div>
    )
}