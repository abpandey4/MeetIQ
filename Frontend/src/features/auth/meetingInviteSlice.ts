import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface MeetingInviteState {
    meetingId: string | null;
    meetingPassword: string | null;
}

const initialState: MeetingInviteState = {
    meetingId: null,
    meetingPassword: null,
};

const meetingInviteSlice = createSlice({
    name: "meetingInvite",
    initialState,
    reducers: {
        setMeetingInvite: (
            state,
            action: PayloadAction<{
                meetingId: string;
                meetingPassword: string;
            }>
        ) => {
            state.meetingId = action.payload.meetingId;
            state.meetingPassword = action.payload.meetingPassword;
        },

        clearMeetingInvite: (state) => {
            state.meetingId = null;
            state.meetingPassword = null;
        },
    },
});

export const { setMeetingInvite, clearMeetingInvite } =
    meetingInviteSlice.actions;

export default meetingInviteSlice.reducer;