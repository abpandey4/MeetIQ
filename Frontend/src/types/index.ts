export interface User{
    id: string
    fullName: string
    email: string
}

export interface apiResponse<T>{         // T all res to contains diff datatypes
    success: boolean
    message: string
    data: T
}

export interface apiError{
    success: false
    message: string
    errors?: string[]
}

export type ThemeMode = "light" | "dark" | "system"