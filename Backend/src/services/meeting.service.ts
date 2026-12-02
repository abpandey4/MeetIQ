import crypto from "crypto";
import bcrypt from "bcrypt";

const generateMeetingId = (): string =>{
    return crypto.randomInt(100000000, 10000000000).toString();
};

const generateMeetingPassword = (): string =>{
    return crypto.randomInt(100000, 1000000).toString();
}

const hashMeetingPassword = async(
    password: string
): Promise<string> =>{
    return bcrypt.hash(password, 10);
};

export {
    generateMeetingId,
    generateMeetingPassword,
    hashMeetingPassword
}