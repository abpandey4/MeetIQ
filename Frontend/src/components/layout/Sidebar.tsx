import { NavLink } from "react-router";
import { useLogoutMutation } from"../../features/auth/authApi";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { logout } from "../../features/auth/authSlice";

import {
    LayoutDashboard,
    Video,
    CalendarDays,
    FileText,
    Settings,
    Brain,
    X,
    UserRound,
    Search,
    LogOut
} from "lucide-react";
import Button from "../ui/Button.custom";



interface SidebarProps{
    onClose?: ()=>void;
}

const navigationItems =[
    {
        label: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        label: "My Profile",
        path: "/profile",
        icon: UserRound
    },
    {
        label: "Meetings",
        path: "/meetings",
        icon: Video
    },
    {
        label: "Calendar",
        path: "/calendar",
        icon: CalendarDays,
    },
    {
        label: "Transcripts",
        path: "/transcripts",
        icon: FileText
    },
    {
        label: "Search & Ask AI",
        path: "/search",
        icon: Search
    },
    {
        label: "AI Insights",
        path: "/insights",
        icon: Brain,
    },
    {
        label: "Settings",
        path: "/settings",
        icon: Settings,
    }
];

export default function Sidebar({ onClose }: SidebarProps){

    const dispatch = useDispatch();
    const navigate = useNavigate(); 
    const [logoutUser] = useLogoutMutation();

    const handleLogout = async () => {
        try {
            await logoutUser().unwrap();
        } catch (error) {
            console.error("Logout API failed:", error);
        } finally {
            dispatch(logout());
            navigate("/login");
        }
    };

    return(
        <aside className="flex h-full w-64 flex-col bg-sidebar text-sidebar-foreground">
            <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
                <NavLink
                  to="/dashboard"
                  className="flex items-center gap-3"
                  onClick={onClose}
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sidebar-primary">
                        <Video size={20} className="text-side-primary-foreground"/>
                    </div>

                    <span className="text-xl font-bold tracking-tight">MeetIQ</span>
                </NavLink>

                {onClose && (
                    <Button
                        type="button"
                        onClick={onClose}
                        aria-label="Close navigation menu"
                        className="rounded-lg p-2 hover:bg-sidebar-accent md:hidden" 
                    >
                        <X size={20}/>
                    </Button>
                )}
            </div>

            <nav
                aria-label="Main navigation"
                className="flex-1 space-y-1 px-3 py-6" 
            >
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Workspace
                </p>

                {navigationItems.map(({label, path, icon: Icon}) =>(
                    <NavLink
                        key={path}
                        to={path}
                        onClick={onClose}
                        className={({isActive}) =>
                            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                isActive 
                                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                                : "text-sidebar-foreground hover:bg-sidebar-accent"
                            }`}
                    >
                        <Icon size={18} aria-hidden="true"/>
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="border-t border-sidebar-border p-4 space-y-3">
                <div className="rounded-xl bg-sidebar-accent p-3">
                    <p className="text-sm font-semibold">AI Meeting Assistant</p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                        Turn conversations into actionable insights
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
                >
                    <LogOut size={18} aria-hidden="true" />
                    <span>Logout</span>
                </button>
            </div>

        </aside>
    )
}