import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const themes = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor}
] as const;

export default function ThemeToggle(){
    const { theme, setTheme} = useTheme();

    return(
        <div
           className="inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1"
           role="group"
           aria-label="Choose appreance"
        >
            {themes.map(({value, label, icon: Icon})=>{
                const isActive = theme === value;

                return(
                    <button 
                        key={value}
                        type="button"
                        onClick={()=>setTheme(value)}
                        aria-label={`${label} theme`}
                        aria-pressed={isActive}
                        title={`${label}theme`}
                        className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                            isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        } `}
                    >
                        <Icon size={16} aria-hidden="true"/>
                        <span>{label}</span>
                        
                    </button>
                );
            })}

        </div>
    )
}