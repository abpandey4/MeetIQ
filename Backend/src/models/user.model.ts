import mongoose, {Schema} from "mongoose";

interface IUser{
    name: string,
    email: string,
    passwordHash: string,
    avatar: string,
    role: "user" | "admin",
    status: "active" | "blocked",
    lastloginAt: Date | null,
    refreshToken: string | null,
    resetPasswordToken: string | null;
    resetPasswordExpires: Date | null;
}

const userSchema = new Schema<IUser>({
    name:{
        type: String,
        required: true,
        trim: true,
    },
    email:{
        type: String,
        required: true, 
        unique: true,
        lowercase:true,
    },
    passwordHash:{
        type: String,
        required: true,
    },
    avatar:{
        type: String,
        default: "",
    },
    role:{
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
    status:{
        type: String,
        enum: ["active", "blocked"],
        default: "active"
    },
    lastloginAt:{
        type: Date,
        default: null,
    },
    refreshToken:{
        type: String,
        default: null
    },
    resetPasswordToken:{
        type: String,
        default: null
    },
    resetPasswordExpires:{
        type: Date,
        default: null
    },
},{timestamps: true});

const User = mongoose.model<IUser>("User", userSchema);

export default User;