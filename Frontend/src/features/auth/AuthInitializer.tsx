import { useEffect } from "react";
import { useAppDispatch } from "@/app/hooks";
import { authApi } from "./authApi";
import { setAuthInitialized } from "./authSlice";

export default function AuthInitializer(){

    const dispatch = useAppDispatch();

    useEffect(() =>{

        let isMounted = true;

        const restoreSession = async ()=>{
            try {
                await dispatch(
                    authApi.endpoints.refreshAccessToken.initiate()
                ).unwrap();

                await dispatch(
                    authApi.endpoints.getCurrentUser.initiate()
                ).unwrap();
            } catch (error) {
                console.error("Seesion restoration failed:",error);
            } finally{
                if(isMounted){
                    dispatch(setAuthInitialized());
                }
            }
        };

        void restoreSession();

        return () =>{
            isMounted = false;
        };
    }, [dispatch]);

    return null;

    
}