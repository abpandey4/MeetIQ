import { createSlice, type PayloadAction} from '@reduxjs/toolkit';

interface User{
    id: string;
    fullName: string;
    email: string;
    role?: string;
    status?: string;
    avatar?: string | null;
}

interface AuthState{
    user: User | null
    accessToken: string | null
    isAuthenticated: boolean
    isInitialized: boolean
}

const initialState: AuthState = {
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isInitialized: false
}


const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (state, action: PayloadAction<{user: User; accessToken: string}>)=>{
            state.user = action.payload.user
            state.accessToken = action.payload.accessToken
            state.isAuthenticated = true
        },

        logout: (state) =>{
            state.user = null
            state.accessToken = null
            state.isAuthenticated = false
        },

        setAccessToken:(state, action: PayloadAction<string>) =>{
            state.accessToken = action.payload;
            state.isAuthenticated = true;
        },

        setAuthInitialized: (state) =>{
            state.isInitialized = true;
        },

        setUser: (state, action: PayloadAction<User>)=>{
            state.user = action.payload;
            state.isAuthenticated = true
        }


    },
})

export const { setCredentials, setAccessToken, setAuthInitialized, setUser, logout  } = authSlice.actions

export default authSlice.reducer

