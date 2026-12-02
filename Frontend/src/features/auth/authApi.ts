// RTK Query

import { baseApi } from "@/app/api/baseApi";
import { setCredentials, setAccessToken, setUser } from "./authSlice";
import type { ApiResponse } from "@/types/meeting.types";


interface LoginRequest {
    email: string;
    password: string;
}

interface LoginResponse {
    statusCode: number;
    data: {
        user: {
            id: string;
            name: string;
            email: string;
            role: string;
            status: string;
        };
        accessToken: string;
    };
    message: string;
    success: boolean;
}

interface CurrentUserResponse {
    statusCode: number;
    data: {
            _id: string;
            name: string;
            email: string;
            role: string;
            status: string;
            avatar: string | null;
        }   
        message: string;
        success: boolean;
    }
    

interface ProfileResponse{
    statusCode: number;
    data:{
        _id: string;
        name: string;
        email: string;
        role: string;
        status: string;
        avatar: string | null;
    };
    message: string;
    success: boolean;
}

interface UpdateProfileRequest{
    name?: string;
    email?: string;
}

interface RefreshTokenResponse{
    statusCode: number;
    data:{
        accessToken: string;
    };
    message: string;
    success: string;
}

export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation<LoginResponse, LoginRequest>({
            query: (credentials) => ({
                url: "/api/v1/user/login",
                method: "POST",
                body: credentials,
            }),

            async onQueryStarted(_credentials, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;

                    dispatch(
                        setCredentials({
                            user: {
                                id: data.data.user.id,
                                fullName: data.data.user.name,
                                email: data.data.user.email,
                            },
                            accessToken: data.data.accessToken,
                        })
                    );
                } catch (error) {
                    console.error("Login failed", error);
                }
            },
        }),

        refreshAccessToken: builder.mutation<RefreshTokenResponse, void>({
            query: ()=>({
                url: "/api/v1/user/refresh-token",
                method: "POST",
            }),
        

            async onQueryStarted(_arg, { dispatch, queryFulfilled}){

                try {
                    
                    const { data } = await queryFulfilled;

                    dispatch(setAccessToken(data.data.accessToken));
                } catch (error) {
                    console.error("Access token refresh failed", error);
                }
            
            },
        }),

        getCurrentUser: builder.query<CurrentUserResponse, void>({
            query: () => ({
                url: "/api/v1/user/profile",
                method: "GET",
            }),

            async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;

                    dispatch(
                        setUser({
                            id: data.data._id,
                            fullName: data.data.name,
                            email: data.data.email,
                            role: data.data.role,
                            status: data.data.status,
                            avatar: data.data.avatar
                        })
                    );
                } catch (error) {
                    console.error("Unable to fetch current user", error);
                }
            },
        }),

        updateProfile: builder.mutation<ProfileResponse, UpdateProfileRequest>({
            query: (profileData) =>({
                url: "/api/v1/user/profile",
                method: "PATCH",
                body: profileData
            }),

            async onQueryStarted(_arg, { dispatch, queryFulfilled}){
                try{
                    const {data} = await queryFulfilled;

                    dispatch(
                        setUser({
                            id: data.data._id,
                            fullName: data.data.name,
                            email: data.data.email,
                            role: data.data.role,
                            status: data.data.status,
                            avatar: data.data.avatar
                        })
                    )
                }catch(error){
                    console.error("Profile update failed", error);
                }
            }
        }),

        updateAvatar: builder.mutation<ProfileResponse, FormData>({
            query: (formData) =>({
                url: "/api/v1/user/avatar",
                method: "PATCH",
                body: formData,
            }),

            async onQueryStarted(_arg, { dispatch, queryFulfilled}){
                try{

                    const {data} = await queryFulfilled;

                    dispatch(
                        setUser({
                            id: data.data._id,
                            fullName: data.data.name,
                            email: data.data.email,
                            role: data.data.role,
                            status: data.data.status,
                            avatar: data.data.avatar
                        })
                    )
                }catch(error){
                    console.error("Avatar update failed", error);
                }
            }
        }),

        logout: builder.mutation<void, void>({
            query: ()=>({
                url: "/api/v1/user/logout",
                method: "POST"
            }),
        }),

        register: builder.mutation<
            { message: string },
            { name: string; email: string; password: string }>
            ({
            query: (credentials) =>({
                url: "/api/v1/user/register",
                method: "POST",
                body: credentials,
            }),
        }),

        resetPassword: builder.mutation<ApiResponse<null>,
            {
                token: string;
                newPassword: string;
            }
        >({
            query:({ token, newPassword})=>({
                url: "/api/v1/user/reset-password",
                method: "POST",
                body:{
                    token,
                    newPassword,
                },
            }),
        }),

        ForgotPassword: builder.mutation<ApiResponse<null>,
            {email: string}
        >({

            query: (data) =>({
                url:"/api/v1/user/forgot-password",
                method: "POST",
                body: data,
            })
        }),
    })
});

export const {
    useLoginMutation,
    useGetCurrentUserQuery,
    useRefreshAccessTokenMutation,
    useLogoutMutation,
    useRegisterMutation,
    useResetPasswordMutation,
    useForgotPasswordMutation,
    useUpdateProfileMutation,
    useUpdateAvatarMutation
} = authApi;