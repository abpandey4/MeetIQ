import  { Navigate, Outlet, useLocation } from "react-router";
import { useAppSelector } from "@/app/hooks";



export default function ProtectedRoute(){
    const { isAuthenticated, isInitialized } = useAppSelector(
        state => state.auth
    );

    const location = useLocation();

    if(!isInitialized){
        return null;
    }

    if(!isAuthenticated){
        return<Navigate 
            to="/login"
            state={{ from: location }}
            replace
        />;
    }

    return <Outlet/>;
}