import fs from "fs";
import cloudinary from "../config/cloudinary.js";


const uploadtoCloudinary = async(localFilePath: string) =>{
    try {
        if(!localFilePath){
            return null;
        }
        
        const response = await cloudinary.uploader.upload(
            localFilePath,
            {
                resource_type: "auto"
            }
        );

        return response;

    } catch (error) {
        if(fs.existsSync(localFilePath)){
            fs.unlinkSync(localFilePath);
        }
        console.error("Error while uploading file to cloudinary:", error);
        return null;
    };  
}

export default uploadtoCloudinary

