import { LoaderCircle } from "lucide-react";

interface LoadingSpinnerProps{
    size?: number;
    label?: string;
    fullScreen?: boolean;
}

export default function LoadingSpinner({
    size = 24,
    label = "loading...",
    fullScreen = false,
}: LoadingSpinnerProps){
    const spinner = (
        <div 
            className="flex items-center gap-3 text-muted-foreground"
            role="status"
            aria-live="polite"
        >
            <LoaderCircle
                size={size}
                className="animate-spin text-primary"
                aria-hidden="true"   
            />

            <span className="text-sm">{label}</span>
        </div>
    )

    if(fullScreen){
        return(
            <div className="flex min-h-screen items-center justify-center bg-background p-6">
                {spinner}
            </div>
        )
    }

    return spinner;
}