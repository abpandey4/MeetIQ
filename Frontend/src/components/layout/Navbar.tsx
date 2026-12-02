import { Bell, Menu } from "lucide-react";;
import Button from "../ui/Button.custom";
import ThemeToggle from "../ui/ThemeToggle";

interface NavbarProps{
    onMenuClick? : () => void;
    title?: string
}

export default function Navbar({
    onMenuClick,
    title = "Dashboard"
}:NavbarProps){

    return(
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
          <div className="flex items-center gap-3">

            {onMenuClick &&(
                <Button 
                  variant="outline"
                  onClick={onMenuClick}
                  aria-label="Open navigation menu"
                  className="border-transparent bg-transparent p-2 hover:bg-accent md:"
                >
                    <Menu size={20} aria-hidden="true"/>
                </Button>
            )}

            <h1 className="text-lg font-semibold text-foreground sm:text-xl">
                {title}
            </h1>
            </div>  

            <div className="flex items-center gap-3">
                <ThemeToggle/>

                <Button
                  variant="outline"
                  aria-label="Notifications"
                  className="border-transparent bg-transparent p-2 hover:bg-accent"
                >
                    <Bell size={20} aria-hidden="true"/>
                </Button>
            </div>

        </header>
    )
}