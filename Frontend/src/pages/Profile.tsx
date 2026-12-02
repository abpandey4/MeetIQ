import {
    UserRound,
    Mail,
    ShieldCheck,
    CircleCheck,
    Pencil, 
    Camera
} from "lucide-react";  

import Button from "../components/ui/Button.custom";
import { useGetCurrentUserQuery } from "../features/auth/authApi"; 
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod"; 
import { useEffect, useState, useRef } from "react";
import { profileSchema, type ProfileFormValues } from "../features/auth/authSchema"; 
import { useUpdateProfileMutation, useUpdateAvatarMutation } from "../features/auth/authApi"; 



export default function Profile(){

    const [isEditing, setIsEditing] = useState(false);
    const [isAvatarOpen, setIsAvatarOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [submitError, setSubmitError] = useState("");

    const [updateProfile, {isLoading: isUpdating}] = useUpdateProfileMutation();

    const [updateAvatar, {isLoading: isUpdatingAvatar}] = useUpdateAvatarMutation();
    const{
        register,
        handleSubmit,
        reset,
        formState: { errors, isDirty }
    } = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            name: "",
            email: ""
        }
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    const {data, isLoading, isError, refetch} = useGetCurrentUserQuery();

    const user = data?.data;

    useEffect(()=>{
        if(user){
            reset({
                name: user.name,
                email: user.email
            })
        }
    }, [user, reset]);

    const onSubmit = async(values: ProfileFormValues) => {

        setSuccessMessage("");
        setSubmitError("");

        try{
            await updateProfile(values).unwrap();

            await refetch();

            setSuccessMessage("Profile updated successfully");
            setIsEditing(false);
            console.log("Profile updated successfully");
        }catch(error){
            console.error("Profile update failed", error);
            setSubmitError("Failed to update profile. Please try again.");
        }
    }

    const handleAvatarChange = async( event: React.ChangeEvent<HTMLInputElement>)=>{
        const file = event.target.files?.[0];

        if(!file) return;

        if(!file.type.startsWith("image/")){
            setSubmitError("Please select a valid image file");
            return;
        }

        if(file.size> 5 * 1024 * 1024){
            setSubmitError("Image size must be less then 5MB ");
            return;
        }

        setSubmitError("");
        setSuccessMessage("");

        const formData = new FormData();
        formData.append("avatar", file);

        try {
            await updateAvatar(formData).unwrap();

            await refetch();

            setSuccessMessage("Profile picture updated successfully!");
            setSubmitError("");
        } catch (error) {
            console.error("Avatar upload failed:", error);
            setSubmitError("Failed to upload profile picture.");
        } finally {
            event.target.value = "";
        }
    }

    if(isLoading){
        return(
            <div className="rounded-xl border border-border bg-card p-6">
                <p className="text-sm text-muted-foreground">Loading Profile...</p>
            </div>
        )
    }

    if(isError || !user){
        return (
            <div className="rounded-xl border border-border bg-card p-6">
                <p className="text-card-foreground font-semibold">Unable to load profile</p>

                <Button 
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={refetch}
                >
                    Retry
                </Button>
            </div>
        )
    }

    const initials = user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0,2)
        .toUpperCase();

    return(
        <div className="space-y-8">
            <section>
                <h1 className="text-2xl font-bold text-foreground">My Profile</h1>

                <p className="mt-2 text-sm text-muted-foreground">
                    Manage yours personal information and account details
                </p>
            </section>

            <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">

                        {user.avatar ? (
                            <img
                                src={user.avatar}
                                alt={`${user.name}'s profile`}
                                onClick={()=> setIsAvatarOpen(true)}
                                className="h-full w-full rounded-full object-cover"
                            />

                        ):(
                            initials
                        )}

                        <>
                            <input
                               type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                onChange={handleAvatarChange}
                                className="hidden" 
                            />

                            <button
                                type="button"
                                aria-label="Upload profile picture"
                                onClick={()=> fileInputRef.current?. click()}
                                disabled={isUpdatingAvatar}
                                className="absolute bottom-0 right-0 rounded-full border-2 border-card bg-primary p-2 text-primary-foreground "
                            >
                                {isUpdatingAvatar ? (
                                    <span className="text-xs">...</span>
                                ):(
                                    <Camera size={14}/>
                                )}
                                
                            </button>

                        </>

                    </div>

                    <div className="flex-1">
                        <h2 className="text-xl font-bold text-card-foreground">{user.name}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>

                         <div className="mt-3 flex flex-wrap items-center gap-2">

                            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
                                {user.role}
                            </span>

                            <span className="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium capitalize text-green-700">
                                <CircleCheck size={13} />
                                {user.status}
                            </span>

                        </div>
  
                    </div>

                     <Button 
                        variant="outline"
                        onClick={()=>{
                            setIsEditing(true);
                            setSuccessMessage("");
                            setSubmitError("");
                        }}
                    >
                        <Pencil size={16} />
                        Edit Profile
                    </Button>
                </div>
            </section>

            {successMessage && (
                <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-500">
                    {successMessage}
                </div>
            )}

            {submitError && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                    {submitError}
                </div>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4" 
            >

                <section className="rounded-xl border border-border bg-card p-6 shadow-sm">

                    <div className="mb-6 flex items-center gap-2">
                        <UserRound size={20} className="text-primary" />

                        <h2 className="text-lg font-semibold text-card-foreground">
                            Personal Information
                        </h2>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">

                        <div>
                            <label className="text-sm text-muted-foreground">
                                Full Name
                            </label>

                            {isEditing ? (
                                <>
                                <input
                                        type="text"
                                        {...register("name")}
                                        className="mt-2 w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground outline-none focus:ring-2 focus:ring-primary"
                                /> 

                                {errors.name && (
                                    <p className="mt-1 text-sm text-destructive">{errors.name.message}</p>
                                )}
                                </>
                            ):(
                                <p className="mt-2 font-medium text-card-foreground">{user.name}</p>
                            )}    
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Mail size={15} />
                                Email Address
                            </label>

                            {isEditing ?(
                                <>
                                    <input
                                        type="email"
                                        {...register("email")}
                                        className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground outline-none focus:ring-2 focus:ring-primary"
                                    />

                                    {errors.email && (
                                        <p className="mt-1 text-sm text-destructive">
                                            {errors.email.message}
                                        </p>
                                    )}
                                </>
                            ):(
                                <p className="mt-2 font-medium text-card-foreground">
                                    {user.email}
                                </p>
                            )}  
                        </div>

                    </div>

                </section>

                {isEditing && (
                    <div className="flex justify-end gap-3">

                        <Button
                            variant="outline"
                            onClick={() => {
                                reset({
                                    name: user.name,
                                    email: user.email,
                                });
                                setIsEditing(false);
                                setSubmitError("");
                            }}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={isUpdating || !isDirty}
                        >
                            {isUpdating ? "Saving..." : "Save Changes"}
                        </Button>

                    </div>
                )}

            </form>

            <section className="rounded-xl border border-border bg-card p-6 shadow-sm">

                <div className="mb-6 flex items-center gap-2">
                    <ShieldCheck size={20} className="text-primary" />

                    <h2 className="text-lg font-semibold text-card-foreground">
                        Account Information
                    </h2>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Account Role
                        </p>

                        <p className="mt-2 font-medium capitalize text-card-foreground">
                            {user.role}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Account Status
                        </p>

                        <p className="mt-2 font-medium capitalize text-card-foreground">
                            {user.status}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            User ID
                        </p>

                        <p className="mt-2 break-all font-mono text-sm text-card-foreground">
                            {user._id}
                        </p>
                    </div>

                </div>

            </section>

            {isAvatarOpen && user.avatar && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                    onClick={() => setIsAvatarOpen(false)}
                >
                    <div className="relative max-h-[85vh] max-w-3xl">
                        <button
                            type="button"
                            onClick={()=> setIsAvatarOpen(false)}
                            className="absolute -right-3 -top-3 rounded-full bg-card px-3 py-1 text-foreground shadow-lg"
                        >
                            ✕
                        </button>

                        <img
                            src={user.avatar}
                            alt={`{user.name}'s profile picture`}
                            className="max-h-[85vh] max-w-full rounded-xl object-contain"
                            onClick={(event)=> event.stopPropagation()}
                        />

                    </div>
                </div>
            )}

        </div>
    )
        
}