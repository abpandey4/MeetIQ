import { CalendarDays } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Button from "./Button.custom";

interface EmptyStateProps{
    title: string;
    description: string;
    icon?: LucideIcon;
    actionLabel?: string;
    onAction?: () => void;
}

export default function EmptyState({
    title,
    description,
    icon: Icon = CalendarDays,
    actionLabel,
    onAction
}: EmptyStateProps){
    return(
        <div className="flex flex-col items-center justify-center rounnded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon size={24} aria-hidden="true"/>
          </div>  

          <h2 className="text-lg font-semibold text-card-foreground">{title}</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>

          {actionLabel && onAction && (
            <Button
                type="button"
                className="mt-5"
                onClick={onAction}
            >
                {actionLabel}
            </Button>
          )}

        </div>
    )
}