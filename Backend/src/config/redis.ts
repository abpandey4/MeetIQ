import  { createClient } from "redis";

const redisClient = createClient({
    url: process.env.REDIS_URL || "redis://localhost:6380"
});

redisClient.on("error", (error) =>{
    console.error("Redis Client Error:", error);
});

export default redisClient;