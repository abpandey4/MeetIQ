import { useState, type ReactNode } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

interface AppLayoutProps{
    children: ReactNode;
    title?: string
}

export default function AppLayout({
    children,
    title = "Dashboard",
}: AppLayoutProps){
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const closeSidebar = ()=>{
        setIsSidebarOpen(false)
    };

    return(
        <div className="flex min-h-screen bg-background text-foreground">

            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 md:block">
                <Sidebar/>
            </aside>

            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 z-40 bg-black/50 md:hidden"
                    onClick={closeSidebar}
                    aria-hidden="true"
                />    
            )}

            <aside 
                id="mobile-sidebar"
                className={`fixed inset-y-0 left-0 z-50 w-64 max-w-[85vw] transform bg-sidebar transition-transform duration-200 md:hidden ${
                    isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
                aria-label="Mobile navigation"
                aria-hidden={!isSidebarOpen}
                inert={!isSidebarOpen}
            >
                <Sidebar onClose={closeSidebar}/>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col md:ml-64">
                <Navbar
                    title={title}
                    onMenuClick={() => setIsSidebarOpen(true)}
                />

                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    )
}