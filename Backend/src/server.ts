import app from "./app.js";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import redisClient from "./config/redis.js";
import { createServer } from "http";
import { Server } from "socket.io";
import socketAuthMiddleware from "./middlewares/socketAuth.middleware.js";
import registerMeetingHandlers from "./socket/meetingroom.socket.js";


dotenv.config();

const PORT = process.env.PORT || 8000;

const httpServer = createServer(app);     // using exisiting app created http server


// attaching socket.io to http server

const io = new Server(httpServer, {
    cors: {
        origin: [
            "http://localhost:3000",
            "http://127.0.0.1:5500",
            "http://localhost:5500",
            process.env.FRONTEND_URL
        ].filter((origin): origin is string => Boolean(origin)),
        credentials: true
    }
});

app.set("io", io);

io.use(socketAuthMiddleware);

io.on("connection", (socket)=>{
    console.log(`Authenticated Socket connected: ${socket.id}`);
    console.log(`Authenticated user ID: ${socket.userId}`);

    registerMeetingHandlers(io, socket);

    socket.on("disconnect",()=>{
        console.log(`Socket disconnected: ${ socket.id}`);
    });
});

const startServer = async()=> {
    try {
        // connect to MongoDB

        await connectDB();
        //console.log("MongoDB connected successfully ");

        //connect to Redis

        await redisClient.connect();
        console.log("Redis connected Successfully");

        // Start Express server

        httpServer.listen(PORT, ()=>{
            console.log(`MeetIQ Backend Server is running on ${PORT}`);
        });    
    } catch (error) {
        console.log("Failed to start server", error);
        process.exit(1);
    }
}

startServer();

