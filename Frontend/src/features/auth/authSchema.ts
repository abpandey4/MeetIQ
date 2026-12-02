import {z} from "zod";


export const loginSchema = z.object({
    email:z
        .string()
        .min(1, "Email is required")
        .email("Please Enter a valid email address"),

    password:z
        .string()
        .min(1, "Password is required")
});

export const profileSchema = z.object({
    name: z
        .string()
        .min(2, "Name must contain at least 2 characters")
        .max(50, "Name must not exceed 50 characters"),
    
    email: z
        .string()
        .min(1, "Email is required")
        .email("Please Enter a valid email address")
});


export type LoginFormsValues = z.infer<typeof loginSchema>;

export type ProfileFormValues = z.infer<typeof profileSchema>;