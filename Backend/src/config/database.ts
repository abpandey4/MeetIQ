import dns from "node:dns";
import mongoose from "mongoose";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async(): Promise<void> =>{
    try{
        await mongoose.connect(process.env.MONGODB_URI as string);
        console.log("MongoDB connected successfully");

    }catch(error)
    {
        console.error("MongoDb connection failed:", error);
        process.exit(1);
    }
}

export default connectDB;