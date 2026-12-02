import { useEffect, useRef, useState } from "react";
import type {
    ICameraVideoTrack,
    IAgoraRTCRemoteUser,
    ILocalVideoTrack
} from "agora-rtc-sdk-ng";
import type { Participant } from "./ParticipantsPanels";

interface VideoGridProps {
    localVideoTrack: ICameraVideoTrack | null;
    remoteUsers: IAgoraRTCRemoteUser[];
    screenTrack: ILocalVideoTrack | null;
    isScreenSharing: boolean;
    participantDetails?: Participant[];
}

export default function VideoGrid({
    localVideoTrack,
    remoteUsers,
    screenTrack,
    isScreenSharing,
    participantDetails = []
}: VideoGridProps) {

    const [pinnedUser, setPinnedUser] = useState<string | null>(null);

    const participants = [
        {
            id: "local",
            name: participantDetails[0]?.name ?? "You",
            isLocal: true,
            user: undefined as IAgoraRTCRemoteUser | undefined
        },
        
        ...remoteUsers.map((user) => {
            const participant = participantDetails.find(
                (item) => String(item.uid) === String(user.uid)
            );

            return {
                id: String(user.uid),
                name: participant?.name ?? `Participant ${user.uid}`,
                isLocal: false,
                user
            };
        })
    ];

    const pinnedParticipant = participants.find(
        (participant) => participant.id === pinnedUser
    );

    const mainParticipant = pinnedParticipant || participants[0];

    const otherParticipants = participants.filter(
        (participant) => participant.id !== mainParticipant.id
    );

    const showScreenSharing = isScreenSharing && screenTrack;

    return (
        <div 
            data-video-grid
            className="flex h-full min-h-0 w-full flex-col gap-3 p-3">

            {/* Main Display Area */}
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-gray-950">

                {showScreenSharing && screenTrack ? (
                    <ScreenVideo track={screenTrack} />
                ) : mainParticipant.isLocal ? (
                    <LocalVideo track={localVideoTrack} />
                ) : (
                    <RemoteVideo user={mainParticipant.user!} />
                )}

                <span className="absolute bottom-4 left-4 rounded-md bg-black/60 px-3 py-1.5 text-sm text-white">
                    {showScreenSharing
                        ? "Screen Sharing"
                        : mainParticipant.name}
                </span>

                {!showScreenSharing && participants.length > 1 && (
                    <button
                        type="button"
                        onClick={() => {
                            setPinnedUser(
                                pinnedUser === mainParticipant.id
                                    ? null
                                    : mainParticipant.id
                            );
                        }}
                        className="absolute right-4 top-4 rounded-md bg-black/60 px-3 py-1.5 text-xs text-white hover:bg-black/80"
                    >
                        {pinnedUser ? "Unpin" : "Pinned"}
                    </button>
                )}

            </div>

            {/* Participant Camera Tiles */}
            {(showScreenSharing || otherParticipants.length > 0) && (
                <div className="flex shrink-0 gap-3 overflow-x-auto pb-1">

                    {participants.map((participant) => {

                        if (!showScreenSharing &&
                            participant.id === mainParticipant.id) {
                            return null;
                        }

                        return (
                            <button
                                key={participant.id}
                                type="button"
                                onClick={() => {
                                    setPinnedUser(
                                        participant.id === "local"
                                            ? null
                                            : participant.id
                                    );
                                }}
                                className="relative h-28 w-44 shrink-0 overflow-hidden rounded-xl bg-gray-950 text-left sm:h-32 sm:w-52"
                            >

                                {participant.isLocal ? (
                                    <LocalVideo track={localVideoTrack} />
                                ) : (
                                    <RemoteVideo user={participant.user!} />
                                )}

                                <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-1 text-xs text-white">
                                    {participant.name}
                                </span>

                            </button>
                        );
                    })}

                </div>
            )}

        </div>
    );
}

// Local Camera
function LocalVideo({
    track
}: {
    track: ICameraVideoTrack | null;
}) {

    const videoRef = useRef<HTMLDivElement>(null);

    useEffect(() => {

        if (track && videoRef.current) {
            track.play(videoRef.current,{
                fit: "cover"
            });
        }

    }, [track]);

    return (
        <div
            ref={videoRef}
            className="h-full w-full"
        />
    );
}

// Remote Camera
function RemoteVideo({
    user
}: {
    user: IAgoraRTCRemoteUser;
}) {

    const videoRef = useRef<HTMLDivElement>(null);

    useEffect(() => {

        if (user.videoTrack && videoRef.current) {
            user.videoTrack.play(videoRef.current,{
                fit: "cover"
            });
        }

    }, [user.videoTrack]);

    return (
        <div
            ref={videoRef}
            className="h-full w-full"
        />
    );
}

// Screen Sharing
function ScreenVideo({
    track
}: {
    track: ILocalVideoTrack;
}) {

    const screenRef = useRef<HTMLDivElement>(null);

    useEffect(() => {

        if (track && screenRef.current) {
            track.play(screenRef.current);
        }

    }, [track]);

    return (
        <div
            ref={screenRef}
            className="h-full w-full"
        />
    );
}
