import { Link } from "react-router";
import ThemeToggle from "../components/ui/ThemeToggle";
import Button from "../components/ui/Button.custom";


export default function Home(){
  return(
    <main className="min-h-screen bg-background flex flex-col items-center justify-center text-foreground">
        <div className="mx-auto flex max-w-7xl flex-col items-center px-6 py-10">
            <h1 className="text-5xl font-bold text-indigo-400">MeetIQ</h1>
            <p className="mt-4 text-lg text-muted-foreground">
                Your AI-Powered Meeting Assistant
            </p>

            <div className="mt-6">
                <ThemeToggle/>
            </div>

            <nav className="mt-8 flex-gap-4">
              <Link to="/login">
                <Button>Login</Button>
              </Link>

              <Link to="/dashboard">
                <Button>Dashboard</Button>
              </Link>
            </nav>   
        </div>
    </main>
  );
}