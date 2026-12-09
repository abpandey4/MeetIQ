import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import errorMiddleware from "./middlewares/error.middleware.js";    
import healthRouter from "./routes/health.route.js";
import userRouter from "./routes/user.route.js"; 
import adminRouter from "./routes/admin.route.js";
import meetingRouter from "./routes/meeting.route.js";
import loggerMiddleware from "./middlewares/logger.middleware.js";
import semanticSearchRouter from "./routes/semanticSearch.route.js";
import ragRouter from "./routes/rag.route.js";



const app = express();

const allowedOrigins = [
    "http://localhost",
    "http://localhost:80",
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    process.env.FRONTEND_URL
].filter((origin): origin is string => Boolean(origin));

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());
app.use(loggerMiddleware);

app.get("/", (req,res) => {
    res.status(200)
    .json({
        success: true,
        message: "Welcome to MeetIQ Backend"
    });
});

app.use("/api/v1/", healthRouter);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/meetings", meetingRouter);
app.use("/api/v1/search", semanticSearchRouter);
app.use("/api/v1/rag", ragRouter);



app.use((req,res)=>{
    res.status(404)
    .json({
        success: false,
        message: "Route not found"
    });
});


app.use(errorMiddleware);

export default app;