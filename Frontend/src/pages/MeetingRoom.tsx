import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import AgoraRTC from "agora-rtc-sdk-ng";
import {Users, MessageSquare, Copy, Check, Video} from "lucide-react";
import { 
    useGenerateAgoraTokenMutation, 
    useLeaveMeetingMutation,
    useGetMeetingsByIdQuery,
    useJoinMeetingMutation,
    useTrascribeMeetingMutation,
    useUploadMeetingRecordingMutation,
    useGetMeetingRecordingsQuery
 } from "@/app/api/baseApi";
import VideoGrid from "../components/meeting-room/VideoGrid";
import MeetingControls from "../components/meeting-room/MeetingControls";
import ParticipantsPanel, {type Participant} from "../components/meeting-room/ParticipantsPanels";
import ChatPanel, {type ChatMessage} from "../components/meeting-room/ChatPanel";
import TranscriptPanel, {type TranscriptSegment} from "../components/meeting-room/TranscriptPanel";
import { FileText } from "lucide-react";
import { useAppSelector } from "@/app/hooks";
import { createSocketConnection } from "@/socket/socket"
import type { Socket } from "socket.io-client";
import { useLocation } from "react-router";
import JoinMeetingForm from "../features/auth/joinMeetingForm";


import type{
    IAgoraRTCClient,
    IAgoraRTCRemoteUser,
    ICameraVideoTrack,
    IMicrophoneAudioTrack,
    ILocalVideoTrack
} from "agora-rtc-sdk-ng";
import { size } from "zod";

const getAgoraUidFromUserId = (userId: string): number => {
    const lastEightCharacters = userId.replace(/-/g, "").slice(-8);

    return Number(
        BigInt(`0x${lastEightCharacters}`) % 2147483647n
    ) || 1;
};

const uploadAudioChunk = async(audioBlob: Blob) => {

};

export default function MeetingRoom() {
    const { meetingId } = useParams();

    const {
        data: recordingsResponse,
        isLoading: isLoadingRecordings,
        refetch: refetchRecordings,
    } = useGetMeetingRecordingsQuery(meetingId ?? "", {
        skip: !meetingId,
    });

    const recordings = recordingsResponse?.data ?? [];
    
    const {
        data: meetingResponse,
        isLoading: isMeetingLoading,
        isError: isMeetingError,
    } = useGetMeetingsByIdQuery(meetingId ?? "",{
        skip: !meetingId,
    });

    const meeting = meetingResponse?.data;
    console.log("Complete meeting API response:", meetingResponse);
    console.log("Meeting data:", meetingResponse?.data);
    console.log("Meeting host:", meetingResponse?.data?.host);
    const { accessToken, isInitialized, isAuthenticated } = useAppSelector(
        (state) => state.auth
    )

    const[joinMeeting, { isLoading: isJoiningMeeting}] = useJoinMeetingMutation();

    const[generateAgoraToken] = useGenerateAgoraTokenMutation();

    const clientRef = useRef<IAgoraRTCClient | null>(null);

    const isJoiningRef = useRef(false);

    const isLeavingRef = useRef(false);

    const[localAudioTrack, setLocalAudioTrack] = useState<IMicrophoneAudioTrack | null>(null);

    const[localVideoTrack, setLocalVideoTrack] = useState<ICameraVideoTrack | null>(null);
    
    const[remoteUsers, setRemoteUsers] = useState<IAgoraRTCRemoteUser[]>([]);

    const[socketParticipants, setSocketParticipants] = useState<
        {
            userId: string;
            name: string;
            avatar: string;
            isHost: boolean
        }[]
    >([]);

    const[micStatuses, setMicStatuses] = useState<Record<string, boolean>>({});

    const[screenTrack, setScreenTrack] = useState<ILocalVideoTrack | null>(null);

    const[messages, setMessages] = useState<ChatMessage[]>([]);

    const[isMicOn, setIsMicOn] = useState(true);

    const[isCameraOn, setIsCameraOn] = useState(true);

    const[isScreenSharing, setIsScreenSharing] = useState(false);
    
    const[isRecording, setIsRecording] = useState(false);

    const[activePanel, setActivePanel] = useState<"participants" | "chat" | "transcript" | "recordings">("participants");

    const[transcriptSegments, setTranscriptSegments] = useState<TranscriptSegment[]>([]);

    const[leaveMeeting] = useLeaveMeetingMutation();

    const[linkCopied, setLinkCopied] = useState(false);

    const navigate = useNavigate();

    const location = useLocation();

    const socketRef = useRef<Socket | null>(null);

    const audioContextRef = useRef<AudioContext | null>(null);

    const audioDestinationRef = useRef<MediaStreamAudioDestinationNode | null>(null);

    const audioSourcesRef = useRef<MediaStreamAudioSourceNode[]>([]);

    const videoCanvasRef = useRef<HTMLCanvasElement | null>(null);

    const videoAnimationFrameRef = useRef<number | null>(null);

    const videoRecorderRef = useRef<MediaRecorder | null>(null);

    const videoRecordingChunksRef = useRef<Blob[]>([]);

    const videoRecordingStartedAtRef = useRef<number | null>(null);

    const stopMeetingRecordingRef = useRef<(() => Promise<void>) | null>(null);

    const [isCloudRecording, setIsCloudRecording] = useState(false);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    const recordingStartedAtRef = useRef<number>(0);

    const recordingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const uploadQueueRef = useRef<Promise<void>>(Promise.resolve());

    const isRecordingActiveRef = useRef(false);

    const navigationPassword = location.state?.meetingPassword;

    const { meetingId: inviteMeetingId, meetingPassword: reduxPassword} = useAppSelector((state) => state.meetingInvite);

    const meetingPassword = 
        navigationPassword || (inviteMeetingId === meetingId ? reduxPassword: null);

    const [passwordCopied, setPasswordCopied] = useState(false);
    const [invitationCopied, setInvitationCopied] = useState(false);


    const[joinError, setJoinError] = useState<string | null>(null);
    const[isMeetingAuthorized, setIsMeetingAuthorized] = useState(Boolean(location.state?.meetingAuthorized));

    const[uploadMeetingRecording, { isLoading: isUploadingRecording }] = useUploadMeetingRecordingMutation();

    const { user } = useAppSelector((state) => state.auth);

    console.log("Full authenticated user object:", user);
    console.log("User object keys:", Object.keys(user ?? {}));

    const isHost = meeting?.host === user?.id;

    console.log("Current User:", user?.fullName);
    console.log("Current User ID:", user?.id);
    console.log("Meeting Host ID:", meeting?.host);
    console.log("Is Host:", isHost);

    console.log("Host value:", meeting?.host);
    console.log("Logged-in user ID:", user?.id);
    console.log("Is Host:", isHost);

    console.log("Current authenticated user:", user);
    console.log("Meeting host:", meeting?.host);

    const addAudioSource = (stream: MediaStream) =>{
        const audioContext = audioContextRef.current;
        const destination = audioDestinationRef.current;

        if(!audioContext || !destination)return;

        const source = audioContext.createMediaStreamSource(stream);

        source.connect(destination);

        audioSourcesRef.current.push(source);
    }

    console.log("Socket participants:", socketParticipants);

    console.log(
        "Agora remote users:",
        remoteUsers.map((user) => user.uid)
    );

    const startVideoCanvasCapture = () => {
        const canvas = document.createElement("canvas");

        canvas.width = 1280;
        canvas.height = 720;

        const context = canvas.getContext("2d");

        if (!context) {
            console.error("Unable to initialize recording canvas");
            return;
        }

        videoCanvasRef.current = canvas;

        const drawFrame = () => {
            context.fillStyle = "#000000";
            context.fillRect(0, 0, canvas.width, canvas.height);

            const videos = Array.from(
                document.querySelectorAll<HTMLVideoElement>(
                    "[data-video-grid] video"
                )
            ).filter(
                (video) =>
                    video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
                    video.videoWidth > 0 &&
                    video.videoHeight > 0
            );

            if (videos.length > 0) {
                const columns = Math.ceil(Math.sqrt(videos.length));
                const rows = Math.ceil(videos.length / columns);

                const tileWidth = canvas.width / columns;
                const tileHeight = canvas.height / rows;

                videos.forEach((video, index) => {
                    const column = index % columns;
                    const row = Math.floor(index / columns);

                    const x = column * tileWidth;
                    const y = row * tileHeight;

                    const scale = Math.max(
                        tileWidth / video.videoWidth,
                        tileHeight / video.videoHeight
                    );

                    const width = video.videoWidth * scale;
                    const height = video.videoHeight * scale;

                    const offsetX = (tileWidth - width) / 2;
                    const offsetY = (tileHeight - height) / 2;

                    context.save();

                    context.beginPath();
                    context.rect(x, y, tileWidth, tileHeight);
                    context.clip();

                    context.drawImage(
                        video,
                        x + offsetX,
                        y + offsetY,
                        width,
                        height
                    );

                    context.restore();
                });
            }

            videoAnimationFrameRef.current =
                requestAnimationFrame(drawFrame);
        };

        drawFrame();

        return canvas;
    };

    const createMeetingRecordingStream = (): MediaStream | null => {
        const canvas = startVideoCanvasCapture();

        if (!canvas) {
            console.error("Video canvas could not be created");
            return null;
        }

        const audioStream = audioDestinationRef.current?.stream;

        if (!audioStream) {
            console.error("Audio capture stream is unavailable");

            if (videoAnimationFrameRef.current !== null) {
                cancelAnimationFrame(videoAnimationFrameRef.current);
                videoAnimationFrameRef.current = null;
            }

            return null;
        }

        const videoStream = canvas.captureStream(30);

        const combinedStream = new MediaStream([
            ...videoStream.getVideoTracks(),
            ...audioStream.getAudioTracks(),
        ]);

        return combinedStream;
    };

    const startMeetingRecording = () => {

        if (!isHost) {
            console.log("Only the host can record the meeting");
            return;
        }

        if (videoRecorderRef.current?.state === "recording") {
            console.log("Meeting recording is already active");
            return;
        }

        const stream = createMeetingRecordingStream();

        if (!stream) {
            console.error("Unable to create meeting recording stream");
            return;
        }

        // Common cleanup function for video recording resources
        const cleanupRecordingResources = () => {

            // Stop only video tracks
            stream.getVideoTracks().forEach((track) => track.stop());

            // Cancel canvas animation
            if (videoAnimationFrameRef.current !== null) {
                cancelAnimationFrame(videoAnimationFrameRef.current);
                videoAnimationFrameRef.current = null;
            }

            // Clear canvas reference
            videoCanvasRef.current = null;

            // Reset recording references
            videoRecorderRef.current = null;
            videoRecordingChunksRef.current = [];
            videoRecordingStartedAtRef.current = null;

            setIsCloudRecording(false);
        };

        try {

            // Check browser support
            if (typeof MediaRecorder === "undefined") {
                throw new Error("MediaRecorder is not supported in this browser");
            }

            // Select supported MIME type
            const supportedMimeType = [
                "video/webm;codecs=vp8,opus",
                "video/webm;codecs=vp9,opus",
                "video/webm"
            ].find((type) => MediaRecorder.isTypeSupported(type));

            if (!supportedMimeType) {
                console.error("No supported recording format found");

                cleanupRecordingResources();
                return;
            }

            // Initialize recorder
            const recorder = new MediaRecorder(stream, {
                mimeType: supportedMimeType
            });

            videoRecordingChunksRef.current = [];

            // Capture recording chunks
            recorder.ondataavailable = (event) => {

                if (event.data.size > 0) {
                    videoRecordingChunksRef.current.push(event.data);
                }

            };

            // Handle recording errors
            recorder.onerror = (event) => {
                console.error("Meeting recording error:", event);
            };

            videoRecorderRef.current = recorder;

            videoRecordingStartedAtRef.current = Date.now();

            // Start recording with 1-second chunks
            recorder.start(1000);

            setIsCloudRecording(true);

            console.log("Full meeting recording started");

        } catch (error) {

            console.error("Unable to start meeting recording:", error);

            cleanupRecordingResources();

        }

    };

    const stopMeetingRecording = () => {
        const recorder = videoRecorderRef.current;

        if (!recorder || recorder.state !== "recording") {
            return Promise.resolve();
        }

        return new Promise<void>((resolve, reject) => {
            recorder.onstop = async () => {
                const recordingBlob = new Blob(
                    videoRecordingChunksRef.current,
                    { type: "video/webm" }
                );

                const startedAt = videoRecordingStartedAtRef.current;

                if (startedAt === null) {
                    console.error("Recording start timestamp is missing");
                    return;
                }

                const duration = Math.floor(
                    (Date.now() - startedAt) / 1000
                );

                console.log("Meeting recording finalized:", {
                    size: recordingBlob.size,
                    duration,
                });

                let uploadError: unknown = null;

                try {
                    if (recordingBlob.size === 0) {
                        throw new Error("Recording file is empty");
                    }

                    if (!meeting?._id) {
                        throw new Error("Meeting ID is missing");
                    }

                    const response = await uploadMeetingRecording({
                        meetingId: meeting._id,
                        file: recordingBlob,
                        duration,
                    }).unwrap();

                    console.log("Recording uploaded successfully:", response);
                } catch (error) {
                    uploadError = error;
                    console.error("Recording upload failed:", error);
                } finally {
                    recorder.stream.getVideoTracks().forEach((track) => {
                        track.stop();
                    });

                    if (videoAnimationFrameRef.current !== null) {
                        cancelAnimationFrame(videoAnimationFrameRef.current);
                        videoAnimationFrameRef.current = null;
                    }

                    videoRecordingChunksRef.current = [];
                    videoRecorderRef.current = null;

                    setIsCloudRecording(false);
                }

                if (uploadError) {
                    reject(uploadError);
                } else {
                    resolve();
                }
            };

            recorder.stop();

            console.log("Meeting recording stopped. Preparing upload...");
        });
    };

    stopMeetingRecordingRef.current = stopMeetingRecording;

    useEffect(() =>{
        return () =>{
            const recorder = videoRecorderRef.current;

            if(recorder?.state === "recording"){
                void stopMeetingRecordingRef.current?.().catch((error) =>{
                    console.error("Recordig upload failed during component cleaup:", error);
                });
            }else{
                if(videoAnimationFrameRef.current !== null){
                    cancelAnimationFrame(videoAnimationFrameRef.current);
                    videoAnimationFrameRef.current = null;
                }

                videoCanvasRef.current = null;
            }
        }
    }, []);

    const handleToggleCloudRecording = () =>{
        if(!isHost || isUploadingRecording){
            return;
        }
        if(isCloudRecording){
            stopMeetingRecording();
        }else{
            startMeetingRecording();
        }
    };

    const participants: Participant[] = [
        {
            uid: user?.id ?? "local-user",
            name: user?.fullName ? `${user.fullName} (You)`: "You",
            avatar: user?.avatar ?? "",
            isHost,
            isMicOn
        },
        ...remoteUsers.map((remoteUser) => {
            const participantUserId = socketParticipants.find(
                (item) => getAgoraUidFromUserId(item.userId) === Number(remoteUser.uid)
            );
            return{
                uid: remoteUser.uid,
                    name: participantUserId?.name ?? `Participant ${remoteUser.uid}`,
                    avatar: participantUserId?.avatar ?? "",
                    isHost: participantUserId?.isHost ?? false,
                    isMicOn: participantUserId
                        ? micStatuses[participantUserId.userId] ?? true
                        : true
            };
        })
    ];

    const initializeAudioCapture = async() =>{
        const audioContext = new AudioContext();

        const destination = audioContext.createMediaStreamDestination();

        audioContextRef.current = audioContext;
        audioDestinationRef.current = destination;

        if(audioContext.state === "suspended"){
            await audioContext.resume();
        }
    };

    const uploadAudioChunk = async(
        audioBlob: Blob,
        offsetSeconds: number
    )=>{
        if(!meeting?._id || !accessToken){
            console.error("Meeting ID or access token is missing");
            return;
        }
        if (audioBlob.size === 0) return;

        const formData = new FormData();

        formData.append(
            "file",
            audioBlob,
            `meeting-audio-${offsetSeconds}.webm`
        );

        formData.append("offsetSeconds", offsetSeconds.toString());

        try {
            const response = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/api/v1/meetings/${meeting._id}/transcript`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    },
                    body: formData
                }
            );

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);

                throw new Error(
                    errorData?.message || `Transcription failed: ${response.status}`
                );
            }

            const result = await response.json();

            console.log("Audio transcription saved:", result);
        } catch (error) {
            console.error("Audio chunk upload failed:", error);
        }
    };

    const startAudioRecording = () =>{

        if(!isHost){
            console.log("Only the host records meeting audio");
            return;
        }
        const stream = audioDestinationRef.current?.stream;

        if(!stream){
            console.error("Audio stream is not initialized");
            return;
        }

        if(!MediaRecorder.isTypeSupported("audio/webm;codecs=opus")){
            console.error("WebM audio recording is not supported");
            return;
        }

        recordingStartedAtRef.current = performance.now();

        isRecordingActiveRef.current = true;

        setIsRecording(true);

        const recordNextChunk = () => {
            if (!isRecordingActiveRef.current) return;

            const chunkStartTime = performance.now();

            const offsetSeconds = Math.floor(
                (chunkStartTime - recordingStartedAtRef.current) / 1000
            );

            const recorder = new MediaRecorder(stream, {
                mimeType: "audio/webm;codecs=opus"
            });

            mediaRecorderRef.current = recorder;

            const chunks: BlobPart[] = [];

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunks.push(event.data);
                }
            };

            recorder.onstop = () => {
                const audioBlob = new Blob(chunks, {
                    type: "audio/webm;codecs=opus"
                });
                

                console.log("Audio chunk finalized:", {
                    size: audioBlob.size,
                    offsetSeconds
                });

                if (audioBlob.size > 0) {
                    uploadQueueRef.current = uploadQueueRef.current
                        .then(() => uploadAudioChunk(audioBlob, offsetSeconds))
                        .catch((error) => {
                            console.error("Transcription queue error:", error);
                        });
                }

                if (isRecordingActiveRef.current) {
                    recordNextChunk();
                }
            };

            recorder.start();

            recordingTimerRef.current = setTimeout(() => {
                if (recorder.state === "recording") {
                    recorder.stop();
                }
            }, 5000);
        };

        recordNextChunk();

        console.log("Meeting audio recording started");

    };

    const stopAudioRecording = () => {
        isRecordingActiveRef.current = false;

        setIsRecording(false);

        if (recordingTimerRef.current) {
            clearTimeout(recordingTimerRef.current);
            recordingTimerRef.current = null;
        }

        const recorder = mediaRecorderRef.current;

        if (recorder && recorder.state === "recording") {
            recorder.stop();
        }

        mediaRecorderRef.current = null;

        console.log("Meeting audio recording stopped");
    };

    const joinAgoraChannel = async () => {
        if (isJoiningRef.current || clientRef.current) {
            console.log("Agora connection already exists or is starting");
            return;
        }

        isJoiningRef.current = true;

        let client: IAgoraRTCClient | null = null;
        let audioTrack: IMicrophoneAudioTrack | null = null;
        let videoTrack: ICameraVideoTrack | null = null;

        try {
            if (!meetingId) {
                throw new Error("Meeting ID is missing");
            }

            await initializeAudioCapture();

            // Generate Agora token
            const response = await generateAgoraToken(meetingId).unwrap();

            const { appId, channelName, token, uid } = response.data;

            console.log("Agora local identity:", {
                meetingId,
                uid,
                channelName,
                userId: user?.id,
            });

            // Create Agora client
            client = AgoraRTC.createClient({
                mode: "rtc",
                codec: "vp8"
            });

            clientRef.current = client;

            // Register Agora events
            client.on("user-joined", handledUserJoined);
            client.on("user-left", handleUserLeft);
            client.on("user-published", handleUserPublished);

            client.on("user-unpublished", (user, mediaType) => {
                console.log(
                    `User ${user.uid} unpublished ${mediaType}`
                );
            });

            // Join channel
            await client.join(appId, channelName, token, uid);

            console.log("Successfully joined Agora channel");

            setRemoteUsers([...client.remoteUsers]);

            // Create microphone and camera tracks
            [audioTrack, videoTrack] =
                await AgoraRTC.createMicrophoneAndCameraTracks();

            // Store local tracks
            setLocalAudioTrack(audioTrack);
            setLocalVideoTrack(videoTrack);

            if(audioTrack){
                const localStream = new MediaStream([
                    audioTrack.getMediaStreamTrack()
                ]);
                addAudioSource(localStream);
            }

            // Publish local tracks
            await client.publish([audioTrack, videoTrack]);

            console.log("Local audio and video published successfully");

            console.log("Host audio track status:", {
                enabled: audioTrack.enabled,
                muted: audioTrack.muted,
                mediaTrackEnabled: audioTrack.getMediaStreamTrack().enabled
            });

            startAudioRecording();

        } catch (error) {
            console.error("Failed to join Agora channel:", error);

            // Clean up only when joining fails
            audioTrack?.stop();
            audioTrack?.close();

            videoTrack?.stop();
            videoTrack?.close();

            if (client) {
                try {
                    if (client.connectionState !== "DISCONNECTED") {
                        await client.leave();
                    }
                } catch (cleanupError) {
                    console.error(
                        "Failed to clean up Agora client:",
                        cleanupError
                    );
                }
            }

            if (clientRef.current === client) {
                clientRef.current = null;
            }

            setLocalAudioTrack(null);
            setLocalVideoTrack(null);

        } finally {
            isJoiningRef.current = false;
        }
    };

    const handleToggleMic = async() =>{
        if(!localAudioTrack)return;

        const nextState = !isMicOn;

        console.log("MIC TOGGLE:", {
            userId: user?.id,
            localTrackId: localAudioTrack.getTrackId(),
            agoraUid: clientRef.current?.uid,
            nextState,
        });

        await localAudioTrack.setEnabled(nextState);

        setIsMicOn(nextState);

        socketRef.current?.emit("meeting:mic-status",{
            meetingId,
            isMicOn: nextState
        });
    };

    const handleToggleCamera = async () => {
        if (!localVideoTrack) return;

        const nextState = !isCameraOn;

        await localVideoTrack.setEnabled(nextState);

        setIsCameraOn(nextState);
    };

    const handleToggleRecording = () =>{
        if(!isHost) return;

        if(isRecordingActiveRef.current){
            stopAudioRecording();
        }else{
            startAudioRecording();
        }
    };

    const handleToggleScreenShare = async () => {
        const client = clientRef.current;

        if (!client) return;

        if (isScreenSharing && screenTrack) {
            await client.unpublish(screenTrack);

            screenTrack.stop();
            screenTrack.close();

            setScreenTrack(null);
            setIsScreenSharing(false);

            if (localVideoTrack) {
                await client.publish(localVideoTrack);
            }
            return;
        }
        try {
            const createdTrack = await AgoraRTC.createScreenVideoTrack(
                {},
                "disable"
            );

            const newScreenTrack = Array.isArray(createdTrack)
                ? createdTrack[0]
                : createdTrack;

            await client.unpublish(localVideoTrack ?? undefined);
            await client.publish(newScreenTrack);

            newScreenTrack.on("track-ended", async() =>{
                await client.unpublish(newScreenTrack);

                newScreenTrack.close();

                setScreenTrack(null);
                setIsScreenSharing(false);

                if(localVideoTrack){
                    await client.publish(localVideoTrack)
                }
            });

            setScreenTrack(newScreenTrack);
            setIsScreenSharing(true);

        } catch (error) {
            console.error("Screen sharing failed:", error);
        }
    };

    const handleLeaveMeeting = async () => {
        try {

            if(videoRecorderRef.current?.state === "recording"){
                console.log("Stopping meeting recordingbefore leaving");

                await stopMeetingRecording()
            }

            if (meetingId) {
                await leaveMeeting(meetingId).unwrap();
            }

            console.log("Participant marked as left");

        } catch (error) {
            console.error("Backend leave request failed:", error);

        } finally {
            const client = clientRef.current;

            if (client) {

                try {
                    if (client.connectionState === "CONNECTED") {
                        const tracksToUnpublish = [];

                        if (localAudioTrack) {
                            tracksToUnpublish.push(localAudioTrack);
                        }

                        if (isScreenSharing && screenTrack) {
                            tracksToUnpublish.push(screenTrack);

                        } else if (localVideoTrack) {
                            tracksToUnpublish.push(localVideoTrack);
                        }

                        if (tracksToUnpublish.length > 0) {
                            await client.unpublish(tracksToUnpublish);
                        }
                    }
                } catch (error) {
                    console.error("Agora unpublish failed:", error);
                }

                try {
                    if (client.connectionState !== "DISCONNECTED") {
                        await client.leave();
                    }

                    console.log("Successfully left Agora channel");

                } catch (error) {
                    console.error("Agora leave failed:", error);
                }
            }

            localAudioTrack?.stop();
            localAudioTrack?.close();

            localVideoTrack?.stop();
            localVideoTrack?.close();

            screenTrack?.stop();
            screenTrack?.close();

            clientRef.current = null;

            setLocalAudioTrack(null);
            setLocalVideoTrack(null);
            setScreenTrack(null);
            setRemoteUsers([]);

            setIsMicOn(false);
            setIsCameraOn(false);
            setIsScreenSharing(false);

            navigate("/dashboard");
        }
    };

    const handledUserJoined = (user: IAgoraRTCRemoteUser) => {
        setRemoteUsers((previousUsers) => {
            const alreadyExists = previousUsers.some(
                (item) => item.uid === user.uid
            );

            if(alreadyExists) return previousUsers;

            return[...previousUsers, user]
        });
    };

    const handleUserLeft = (user: IAgoraRTCRemoteUser) =>{
        setRemoteUsers((previousUsers)=> previousUsers.filter(
            (item) => item.uid !== user.uid
        ));
    };

    const handleUserPublished = async(
        user: IAgoraRTCRemoteUser,
        mediaType: "audio" | "video"
    ) => {

        console.log("Agora user-published event received:", user.uid, mediaType);
        const client = clientRef.current;

        if(!client) return;

        await client.subscribe(user, mediaType);
        console.log("Subscribed to remote user:", user.uid, mediaType);

        if(mediaType === "audio"){
            const remoteTrack = user.audioTrack;
            console.log("Remote audio track:", remoteTrack);

            if(remoteTrack){
                const remoteStream = new MediaStream([
                    remoteTrack.getMediaStreamTrack()
                ]);

                addAudioSource(remoteStream);

                console.log("Remote audio added to recording:", user.uid);
            }

        }

        setRemoteUsers((previousUsers) => {
            const userExists = previousUsers.some(
                (item) => item.uid === user.uid
            );

            if(userExists){
                return[...previousUsers];
            }
            return[...previousUsers, user]
        });
    };

    const handleSendMessage = (message: string) => {
        const socket = socketRef.current;

        if (!socket || !socket.connected || !meetingId) {
            console.error("Chat socket is not connected");
            return;
        }

        socket.emit("chat:send", {
            meetingId,
            content: message
        });
    };

    type TranscriptSocketSegment = {
        id: string;
        speaker: string;
        text: string;
        start: number;
        end: number;
    };  

    type TranscriptSocketPayload = {
        meetingId: string;
        segments: TranscriptSocketSegment[];
    };

    const mergeTranscriptSegments = (
        incomingSegments: TranscriptSocketSegment[]
    ) => {
        setTranscriptSegments((previousSegments) => {
            const segmentMap = new Map(
                previousSegments.map((segment) => [segment.id, segment])
            );

            incomingSegments.forEach((segment) => {
                segmentMap.set(segment.id, {
                    id: segment.id,
                    speaker: segment.speaker,
                    text: segment.text,
                    timestamp: segment.start
                });
            });

            return Array.from(segmentMap.values()).sort(
                (a, b) => a.timestamp - b.timestamp
            );
        });
    };

    useEffect(() => {
        if (
            !isInitialized || 
            !isAuthenticated || 
            !accessToken || 
            !meetingId || 
            (!isHost && !isMeetingAuthorized)
        ) {
            return;
        }

        const socket = createSocketConnection(accessToken);

        socketRef.current = socket;

        socket.on("connect", () => {
            console.log("Socket.IO connected:", socket.id);

            socket.emit("meeting:join", {
                meetingId
            });
        });

        socket.on("meeting:joined", (data) => {
            console.log("Successfully joined meeting room:", data);

            socket.emit("meeting:mic-status", {
                meetingId,
                isMicOn: true
            });

            socket.emit("chat:history", {
                meetingId,
                limit: 50
            });
        });

        socket.on("meeting:error", (data: { message: string }) => {
            console.error("Meeting Socket.IO error:", data.message);
        });

        socket.on("chat:message",(data:{
            _id: string;
            sender: string;
            senderName: string;
            content: string;
            createdAt: string;
        }) =>{
            const newMessage: ChatMessage = {
                id: data._id,
                sender: data.senderName,
                message: data.content,
                timestamp: new Date(data.createdAt),
                isOwn: data.sender === user?.id
            }

            setMessages((previousMessages) => [
                ...previousMessages,
                newMessage
            ]);
        });

        socket.on("chat:history", (data: {
            meetingId: string;
            message: {
                _id: string;
                sender: string;
                senderName: string;
                content: string;
                createdAt: string;
            }[];
        }) => {
            const historyMessages: ChatMessage[] = data.message.map((item) => ({
                id: item._id,
                sender: item.senderName,
                message: item.content,
                timestamp: new Date(item.createdAt),
                isOwn: item.sender === user?.id
            }));

            setMessages(historyMessages);
        });

        socket.on("connect_error", (error) => {
            console.error("Socket.IO connection failed:", error.message);
        });

        
        socket.on("meeting:participants",
            (data: {
                meetingId: string; 
                participants: { 
                    userId: string;
                    name: string;
                    avatar: string;
                    isHost: boolean
                }[]; }) => {
                console.log("Meeting participants:", data.participants);

                setSocketParticipants(data.participants);
        });

        
        socket.on("meeting:user-joined",
            (data: {
                userId: string;
                name: string;
                avatar: string;
                isHost: boolean;
            }) => {
                console.log("Participant joined:", data);

                setSocketParticipants((previous) => {
                    const alreadyExists = previous.some(
                        (participant) => participant.userId === data.userId
                    );

                    if (alreadyExists) {
                        return previous;
                    }

                    return [...previous, data];
                });
            }
        );

        socket.on("meeting:user-left",
            (data: { meetingId: string; userId: string }) => {
                console.log("Participant left:", data.userId);

                setSocketParticipants((previous) =>
                    previous.filter((participant) => participant.userId !== data.userId)
                );

                setMicStatuses((previous) =>{
                    const updated = { ...previous };
                    delete updated[data.userId];
                    return updated;
                });
        });

        socket.on("meeting:mic-status",
            (data: { userId: string; isMicOn: boolean }) => {
                console.log("Participant microphone status:", data);

                setMicStatuses((previous) => ({
                    ...previous,
                    [data.userId]: data.isMicOn
                }));
        });

        socket.on("transcript:history", (data: TranscriptSocketPayload) =>{
            console.log("Transcript history recieved:", data);

            if(data.meetingId !== meetingId) return;

            mergeTranscriptSegments(data.segments);
        });

        socket.on("transcript:segments", (data: TranscriptSocketPayload)=>{
            console.log("Live transcript recieved:", data);

            if(data.meetingId !== meetingId) return;

            mergeTranscriptSegments(data.segments);
        });

        socket.connect();

        return () => {
            socket.emit("meeting:leave", { meetingId });

            socket.disconnect();

            socketRef.current = null;

            console.log("Socket.IO disconnected");
        };

    }, [isInitialized, isAuthenticated, accessToken, meetingId, isHost, isMeetingAuthorized ]);

    const handleCopyMeetingLink = async () => {
        try {
            const meetingLink = `${window.location.origin}/meetings/${meetingId}/room`;

            await navigator.clipboard.writeText(meetingLink);

            setLinkCopied(true);

            setTimeout(() => {
                setLinkCopied(false);
            }, 2000);
        } catch (error) {
            console.error("Failed to copy meeting link:", error);
        }
    };

    const handleCopyMeetingPassword = async () => {
        if (!meetingPassword) {
            console.error("Meeting password is unavailable");
            return;
        }

        try {
            await navigator.clipboard.writeText(meetingPassword);

            setPasswordCopied(true);
            setTimeout(() => setPasswordCopied(false), 2000);
        } catch (error) {
            console.error("Failed to copy meeting password:", error);
        }
    };

    const handleCopyFullInvitation = async () => {
        if (!meetingPassword || !meetingId) {
            console.error("Meeting invitation details are unavailable");
            return;
        }

        try {
            const meetingLink =
                `${window.location.origin}/meetings/${meetingId}/room`;

            const invitation = `You're invited to join my MeetIQ meeting!

    Meeting Link: ${meetingLink}
    Meeting Password: ${meetingPassword}`;

            await navigator.clipboard.writeText(invitation);

            setInvitationCopied(true);
            setTimeout(() => setInvitationCopied(false), 2000);
        } catch (error) {
            console.error("Failed to copy invitation:", error);
        }
    };

    const handleJoinMeeting = async (password: string) => {
        if (!meetingId) return;

        setJoinError(null);

        try {
            await joinMeeting({
                meetingId,
                password,
            }).unwrap();

            setIsMeetingAuthorized(true);

        } catch (error) {
            console.error("Meeting join failed:", error);

            setJoinError("Unable to join meeting. Please check the password and try again.");
        }
    };

    useEffect(()=>{

        if(!isHost && !isMeetingAuthorized) return;

        joinAgoraChannel();
    },[isHost, isMeetingAuthorized]);

    if(!isHost && !isMeetingAuthorized){
        return(
            <JoinMeetingForm
                meetingTitle={meeting?.title}
                isJoining={isJoiningMeeting}
                error={joinError}
                onSubmit={handleJoinMeeting}
            />

        )
    }




    return (
        <div className="flex h-screen overflow-hidden bg-gray-950 text-white">

            <main className="flex min-w-0 min-h-0 flex-1 flex-col overflow-hidden">

                <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">

                    <div>
                        <h2 className="text-sm font-semibold text-white">
                            Meeting Room
                        </h2>
                        <p className="text-xs text-gray-400">
                            Meeting ID: {meetingId}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">

                        <button
                            type="button"
                            onClick={handleCopyMeetingLink}
                            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                        >
                            {linkCopied ? <Check size={16} /> : <Copy size={16} />}
                            {linkCopied ? "Link Copied!" : "Copy Link"}
                        </button>

                        <button
                            type="button"
                            onClick={handleCopyMeetingPassword}
                            disabled={!meetingPassword}
                            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {passwordCopied ? <Check size={16} /> : <Copy size={16} />}
                            {passwordCopied ? "Password Copied!" : "Copy Password"}
                        </button>

                        <button
                            type="button"
                            onClick={handleCopyFullInvitation}
                            disabled={!meetingPassword}
                            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {invitationCopied ? <Check size={16} /> : <Copy size={16} />}
                            {invitationCopied ? "Invitation Copied!" : "Copy Invitation"}
                        </button>

                    </div>

                </div>

                <div className="min-h-0 flex-1 overflow-hidden">
                    <VideoGrid
                        localVideoTrack={localVideoTrack}
                        remoteUsers={remoteUsers}
                        screenTrack={screenTrack}
                        isScreenSharing={isScreenSharing}
                        participantDetails={participants}
                    />
                </div>

                <MeetingControls
                    isMicOn={isMicOn}
                    isCameraOn={isCameraOn}
                    isScreenSharing={isScreenSharing}
                    isCloudRecording={isCloudRecording}
                    isUploadingRecording={isUploadingRecording}
                    onToggleMic={handleToggleMic}
                    onToggleCamera={handleToggleCamera}
                    onToggleScreenShare={handleToggleScreenShare}
                    onLeaveMeeting={handleLeaveMeeting}
                    onToggleCloudRecording={handleToggleCloudRecording}
                    canRecord={isHost}
                />

            </main>

            <aside className="hidden h-full min-h-0 w-80 flex-col overflow-hidden border-l border-white/10 bg-gray-950 md:flex">

                <div className="grid grid-cols-4 border-b border-white/10">

                   <button
                        type="button"
                        onClick={() => setActivePanel("participants")}
                        className={`flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-3 text-[11px] font-medium transition ${
                            activePanel === "participants"
                                ? "border-b-2 border-indigo-500 text-indigo-400"
                                : "text-gray-400 hover:bg-white/5 hover:text-white"
                        }`}
                    >
                        <div className="flex items-center gap-1">
                            <Users size={16} />
                            <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[9px]">
                                {participants.length}
                            </span>
                        </div>
                        <span className="truncate">Participants</span>
                    </button>

                    {/* Chat */}
                    <button
                        type="button"
                        onClick={() => setActivePanel("chat")}
                        className={`flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-3 text-[11px] font-medium transition ${
                            activePanel === "chat"
                                ? "border-b-2 border-indigo-500 text-indigo-400"
                                : "text-gray-400 hover:bg-white/5 hover:text-white"
                        }`}
                    >
                        <MessageSquare size={16} />
                        <span>Chat</span>
                    </button>

                    {/* Transcript */}
                    <button
                        type="button"
                        onClick={() => setActivePanel("transcript")}
                        className={`flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-3 text-[11px] font-medium transition ${
                            activePanel === "transcript"
                                ? "border-b-2 border-indigo-500 text-indigo-400"
                                : "text-gray-400 hover:bg-white/5 hover:text-white"
                        }`}
                    >
                        <FileText size={16} />
                        <span>Transcript</span>
                    </button>

                    {/* Recordings */}
                    <button
                        type="button"
                        onClick={() => setActivePanel("recordings")}
                        className={`flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-3 text-[11px] font-medium transition ${
                            activePanel === "recordings"
                                ? "border-b-2 border-indigo-500 text-indigo-400"
                                : "text-gray-400 hover:bg-white/5 hover:text-white"
                        }`}
                    >
                        <Video size={16} />
                        <span>Recordings</span>
                    </button>
 

                </div>

                <div className="min-h-0 flex-1 overflow-hidden">

                    {activePanel === "participants" && (
                        <ParticipantsPanel
                            participants={participants}
                        />
                    )}

                    {activePanel === "chat" && (
                        <ChatPanel
                            messages={messages}
                            onSendMessage={handleSendMessage}
                        />
                    )}

                    {activePanel === "transcript" && (
                        <TranscriptPanel
                            segments={transcriptSegments}
                        />
                    )}

                    {activePanel === "recordings" && (
                        <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
                            <div>
                                <h3 className="text-sm font-semibold text-white">
                                    Meeting Recordings
                                </h3>
                                <p className="mt-1 text-xs text-gray-400">
                                    Saved recordings from this meeting
                                </p>
                            </div>

                            {isLoadingRecordings ? (
                                <p className="text-sm text-gray-400">
                                    Loading recordings...
                                </p>
                            ) : recordings.length === 0 ? (
                                <div className="rounded-xl border border-white/10 bg-white/5 p-5 text-center">
                                    <p className="text-sm text-gray-300">
                                        No recordings available yet.
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Start recording to save this meeting.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {recordings.map((recording) => (
                                        <div
                                            key={recording._id}
                                            className="overflow-hidden rounded-xl border border-white/10 bg-white/5"
                                        >
                                            <video
                                                controls
                                                preload="metadata"
                                                src={recording.recordingUrl}
                                                className="w-full bg-black"
                                            />

                                            <div className="space-y-2 p-3">
                                                <p className="text-sm font-medium text-white">
                                                    Meeting Recording
                                                </p>

                                                <p className="text-xs text-gray-400">
                                                    {new Date(
                                                        recording.createdAt
                                                    ).toLocaleString()}
                                                </p>

                                                <div className="flex justify-between text-xs text-gray-400">
                                                    <span>
                                                        {recording.duration
                                                            ? `${Math.round(recording.duration)} sec`
                                                            : "Duration unavailable"}
                                                    </span>

                                                    <span>
                                                        {recording.format.toUpperCase()}
                                                    </span>
                                                </div>

                                                <a
                                                    href={recording.recordingUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-block text-xs font-medium text-indigo-400 hover:text-indigo-300"
                                                >
                                                    Open recording ↗
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                </div>

            </aside>

        </div>
    );   
}
