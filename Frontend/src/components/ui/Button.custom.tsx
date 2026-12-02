import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "danger"

type ButtonSize = "sm" | "md" | "lg"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>{
    variant?: ButtonVariant
    size?: ButtonSize
}

const baseStyles = "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"

const variantStyles: Record<ButtonVariant, string>={
    primary:"bg-primary text-primary-foreground hover:bg-primary/90",

    secondary:"bg-secondary text-secondary-foreground hover:bg-secondary/80",

    outline:"border border-border bg-transparent text-foreground hover:text-accent-foreground",

    danger:"bg-destructive text-white hover:bg-destructive/90"
};

const sizeStyles: Record<ButtonSize, string> = {

    sm:"px-3 py-1.5 text-sm",
    md:"px-4 py-2 text-sm",
    lg:"px-5 py-2.5 text-base"
}

export default function Button({
    variant = "primary",
    size = "md",
    className = "",
    type = "button", ...props}:ButtonProps){
        return(
            <button type={type} 
            className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
            {...props}
            />
        )
    }