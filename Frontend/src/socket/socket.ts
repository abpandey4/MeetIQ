import { io, type Socket} from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL;

export const createSocketConnection = (accessToken: string): Socket =>{
    return io(SOCKET_URL, {
        autoConnect: false,

        auth:{
            token: accessToken,
        },
        transports: ["websocket", "polling"]
    });
}