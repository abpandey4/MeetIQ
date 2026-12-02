import type { LucideIcon } from "lucide-react";

interface StatsCardProps{
    title: string;
    value: number;
    description: string;
    icon: LucideIcon;
    iconColor: string;
}

export default function StatsCard({
    title,
    value,
    description,
    icon: Icon,
    iconColor,
}: StatsCardProps){
    return(
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">

                <p className="text-sm font-medium text-muted-foreground">{title}</p>

                <div className={`rounded-lg p-2 ${iconColor}`}>
                    <Icon size={20}/>
                </div>

            </div>

            <h2 className="mt-4 text-3xl font-bold text-card-foreground">{value}</h2>

            <p className="mt-2 text-sm text-muted-foreground">{description}</p>

        </div>
    )
};