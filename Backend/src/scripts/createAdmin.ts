import "dotenv/config.js";
import bcrypt from "bcrypt";
import connectDB from "../config/database.js";
import User from "../models/user.model.js";


const createAdmin = async(): Promise<void> =>{
    try {
        await connectDB();

        const adminEmail = "admin@meetiq.com",
        adminPassword = "Admin@12345";

    const existingAdmin = await User.findOne({
        email: adminEmail
    });

    if(existingAdmin){
        if(existingAdmin.role === "admin"){
            console.log("Admin user already exists");
            return;
        }

        existingAdmin.role = "admin";
        await existingAdmin.save();

        console.log("Existing user promoted to admin");
        return;
    }

    const passwordHash = await bcrypt.hash(adminPassword, 10);

    await User.create({
        name: "MeetIQ Admin",
        email: adminEmail,
        passwordHash,
        role: "admin",
        status: "active"
    });

    console.log("Admin user created successfully");
    } catch (error) {
        console.log("Failed to create admin:", error)
    }finally{
        process.exit(0);
    }
}

createAdmin();

