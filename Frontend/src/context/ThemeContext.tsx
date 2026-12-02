import { createContext, useContext, useEffect, useState, type ReactNode} from "react"

type Theme = "light" | "dark" | "system";

interface ThemeContextType{
    theme: Theme;
    setTheme: (theme: Theme) =>void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps{
    children: ReactNode;
}

export function ThemeProvider({children}: ThemeProviderProps){

    const [theme, setTheme] = useState<Theme>(() =>{
        const savedTheme = localStorage.getItem("meetiq-theme")

        if(
            savedTheme === "light" ||
            savedTheme === "dark" ||
            savedTheme === "system"
        ){
            return savedTheme;
        }
        return "system";
    });

    useEffect(()=>{
        const root = document.documentElement;

        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

        const applyTheme = () =>{
            const systemPrefersDark = mediaQuery.matches;

            const isDark = theme === "dark" || (theme === "system" && systemPrefersDark);

            root.classList.toggle("dark", isDark);
            root.style.colorScheme = isDark ? "dark" :"light";
        };

        applyTheme();

        localStorage.setItem("meetiq-theme", theme);

        if(theme === "system"){
            mediaQuery.addEventListener("change", applyTheme)
        }

        return()=>{
            mediaQuery.removeEventListener("change", applyTheme);
        };
    }, [theme]);

    return(
        <ThemeContext.Provider value={{ theme, setTheme}}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme(){
    const context = useContext(ThemeContext);

    if(!context){
        throw new Error("useTheme must be used inside ThemeProvider")
    }
    return context;
}