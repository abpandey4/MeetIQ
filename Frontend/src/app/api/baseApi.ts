//RTK Query API

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { ApiResponse, Meeting } from "@/types/meeting.types";
import type { DashboardResponse } from "@/types/dashboard.types";
import type { MeetingSummary } from "@/types/summary.types";
import { setMeetingInvite } from "@/features/auth/meetingInviteSlice";
import type { SemanticSearchResult} from "@/types/search.types";
import type{ AskAIResponse } from "@/types/askAI.types";

const baseQuery = fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    credentials: "include",

    prepareHeaders: (headers, { getState }) =>{
        const state = getState() as {
            auth: {
                accessToken: string | null
            }
        }

        const token = state.auth.accessToken;

        if(token){
            headers.set("Authorization", `Bearer ${token}`)
        }else{
            headers.delete("Authorization");
        }
        return headers;
    }
});

interface Transcript {
    _id: string;
    meeting: {
        _id: string;
        title: string;
        scheduledAt: string;
    };
    text: string;
    language: string;
    createdAt: string;
}

interface Recording {
    _id: string;
    meeting: string;
    recordingUrl: string;
    publicId: string;
    duration: number;
    format: string;
    size: number;
    uploadedBy: {
        _id: string;
        name: string;
        email: string;
    };
    createdAt: string;
}


export const baseApi = createApi({
    reducerPath: "api",
    baseQuery,
    tagTypes: ["Auth", "Meeting", "Summary", "Transcript", "Recording"],

    endpoints: (builder) =>({
        getMeetings: builder.query<ApiResponse<Meeting[]>, void>({
            query:() => "/api/v1/meetings",
            providesTags: ["Meeting"],
        }),

        getMeetingSummary: builder.query<ApiResponse<MeetingSummary>, string>({
            query: (meetingId) => `/api/v1/meetings/${meetingId}/summary`,
            providesTags: ["Summary"],
        }),

        generateMeetingSummary: builder.mutation<ApiResponse<MeetingSummary>, string>({
            query: (meetingId) => ({
                url: `/api/v1/meetings/${meetingId}/summary`,
                method: "POST"
            }),
            invalidatesTags: ["Summary"],
        }),

        getMeetingsById: builder.query<ApiResponse<Meeting>, string>({
            query: (meetingId) => `/api/v1/meetings/${meetingId}`,
            providesTags: ["Meeting"]
        }),

        createMeeting: builder.mutation<ApiResponse<{
            meeting: Meeting;
            meetingPassword: string;

        }>,{
            title: string;
            description? : string;
            scheduledAt: string;
            participants?: string;
        }
        >({
            query: (body) => ({
                url: "/api/v1/meetings",
                method: "POST",
                body
            }),
            invalidatesTags: ["Meeting"],

            async onQueryStarted(_, {dispatch, queryFulfilled}){
                try {
                        const { data } = await queryFulfilled;

                        dispatch(setMeetingInvite({
                            meetingId: data.data.meeting.meetingId,
                            meetingPassword: data.data.meetingPassword
                        }));
                    } catch (error) {
                        console.error("Failed to capture meeting invitation:", error);
                    }
            }
        }),

        createInstantMeeting: builder.mutation<ApiResponse<{meeting: Meeting; meetingPassword: string}>, void>({
            query: () =>({
                url: "/api/v1/meetings/instant",
                method: "POST"
            }),
            invalidatesTags: ["Meeting"],

            async onQueryStarted(_, { dispatch, queryFulfilled }) {
            try {
                const { data } = await queryFulfilled;

                dispatch(setMeetingInvite({
                    meetingId: data.data.meeting.meetingId,
                    meetingPassword: data.data.meetingPassword
                }));
            } catch (error) {
                console.error("Failed to capture meeting invitation:", error);
            }
        }

        }),

        updateMeeting: builder.mutation<ApiResponse<Meeting>,{
            meetingId: string;
            title?: string;
            description?: string;
            scheduledAt?: string;
            meetingLink?: string;
        }>({
            query:({ meetingId, ...body }) =>({
                url: `/api/v1/meetings/${meetingId}`,
                method: "PATCH",
                body
            }),
            invalidatesTags: ["Meeting"],
        }),

        deleteMeeting: builder.mutation<ApiResponse<unknown>, string>({
            query: (meetingId)=>({
                url: `/api/v1/meetings/${meetingId}`,
                method: "DELETE"
            }),
            invalidatesTags: ["Meeting"]
        }),

        updateMeetingStatus: builder.mutation<ApiResponse<Meeting>,
            {
                meetingId: string;
                status: "live" | "completed" | "cancelled";
            }
        >({
            query: ({meetingId, status}) => ({
                url: `/api/v1/meetings/${meetingId}/status`,
                method: "PATCH",
                body: {status}
            }),
            invalidatesTags: ["Meeting"]
        }),

        getUserDashboard: builder.query<ApiResponse<DashboardResponse>, void>({
            query: () => "/api/v1/user/dashboard"
        }),

        getLatestMeetingSummary: builder.query<ApiResponse<MeetingSummary | null>, void>({
            query: () => "/api/v1/meetings/summary/latest"
        }),

        leaveMeeting: builder.mutation<ApiResponse<unknown>, string>({
            query: (meetingId) =>({
                url: `/api/v1/meetings/${meetingId}/leave`,
                method: "POST"
            }),
            invalidatesTags: ["Meeting"]
        }),

        generateAgoraToken: builder.mutation<{
            success: boolean;
            message: string;
            data: {
                appId: string;
                channelName: string;
                uid: number;
                token: string;
                expiresIn: number;
            },
        }, string
        >({
            query: (meetingId) => ({
                url: `/api/v1/meetings/${meetingId}/token`,
                method: "POST"
            })
        }),

        joinMeeting: builder.mutation<ApiResponse<{
            meetingId: string;
            meetingLink: string;
            title: string;
            status: string;
        }>, {
            meetingId: string;
            password: string;
        }>({
            query: ({ meetingId, password }) => ({
                url: `/api/v1/meetings/${meetingId}/join`,
                method: "POST",
                body: { password } 
            }),
            invalidatesTags: ["Meeting"]
        }),

        trascribeMeeting: builder.mutation<ApiResponse<unknown>,{
            meetingId: string;
            file: Blob;
        }>({
            query:({ meetingId, file })=>{
                const formData = new FormData();

                formData.append("file", file, "meeting-audio.wenm");

                return{
                    url: `/api/v1/meetings/${meetingId}/transcript`,
                    method: "POST",
                    body: formData
                }
            }
        }),

        getUserTranscripts: builder.query<ApiResponse<Transcript[]>, void>({
            query: ()=> "/api/v1/meetings/transcripts",
            providesTags: ["Transcript"]
        }),

        getMeetingTranscript: builder.query<ApiResponse<{
            _id: string;
            meeting:{
                _id: string;
                title: string;
                scheduledAt: string
            };
            text: string;
            language: string;
            createdAt: string;
        }>,string>({
            query: (meetingId)=> `/api/v1/meetings/${meetingId}/transcript`,
            providesTags: ["Transcript"],
        }),

        uploadMeetingRecording: builder.mutation<
            ApiResponse<Recording>,
            {
                meetingId: string;
                file: Blob;
                duration: number;
            }
        >({
            query: ({ meetingId, file, duration }) => {
                const formData = new FormData();

                formData.append("recording", file, "meeting-recording.webm");
                formData.append("duration", String(duration));

                return {
                    url: `/api/v1/meetings/${meetingId}/recording`,
                    method: "POST",
                    body: formData,
                };
            },
            invalidatesTags: ["Recording"],
        }),

        getMeetingRecordings: builder.query<ApiResponse<Recording[]>,string>({
            query: (meetingId) =>
                `/api/v1/meetings/${meetingId}/recordings`,
            providesTags: ["Recording"],
        }),

        searchMeetingTranscript: builder.mutation<ApiResponse<SemanticSearchResult[]>,
        {
            meetingId: string;
            query: string;
            limit?: number;
            minScore?: number;
        }
        >({
            query: ({ meetingId, query, limit = 5, minScore = 0 }) =>({
                url: `/api/v1/search/${meetingId}`,
                method: "POST",
                body: { 
                    query,
                    limit,
                    minScore
                }
            }),
        }),

        askMeetingQuestion: builder.mutation<ApiResponse<AskAIResponse>,
            {
                meetingId: string;
                question: string;
            }
        >({
            query: ({ meetingId, question }) => ({
                url: `/api/v1/rag/${meetingId}`,
                method: "POST",
                body: { question },
            }),
        }),
    }),

});



export const { 
    useGetMeetingsQuery,
    useGetMeetingsByIdQuery,
    useGetMeetingSummaryQuery,
    useGenerateMeetingSummaryMutation,
    useGetUserDashboardQuery,
    useGetLatestMeetingSummaryQuery,
    useCreateMeetingMutation,
    useUpdateMeetingMutation,
    useDeleteMeetingMutation,
    useUpdateMeetingStatusMutation,
    useCreateInstantMeetingMutation,
    useGenerateAgoraTokenMutation,
    useLeaveMeetingMutation,
    useJoinMeetingMutation,
    useTrascribeMeetingMutation,
    useGetUserTranscriptsQuery,
    useGetMeetingTranscriptQuery,
    useUploadMeetingRecordingMutation,
    useGetMeetingRecordingsQuery,
    useSearchMeetingTranscriptMutation,
    useAskMeetingQuestionMutation
    
} = baseApi;