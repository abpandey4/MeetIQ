import {
    Mic,
    MicOff,
    Video,
    VideoOff,
    MonitorUp,
    PhoneOff,
    Circle,
    Square,
    LoaderCircle
} from "lucide-react";

interface MeetingControlsProps {
    isMicOn: boolean;
    isCameraOn: boolean;
    isScreenSharing: boolean;
    isCloudRecording: boolean;
    isUploadingRecording: boolean;
    onToggleMic: () => void;
    onToggleCamera: () => void;
    onToggleScreenShare: () => void;
    onLeaveMeeting: () => void;
    onToggleCloudRecording: ()=> void;
    canRecord: boolean;
}

export default function MeetingControls({
    isMicOn,
    isCameraOn,
    isScreenSharing,
    isCloudRecording,
    isUploadingRecording,
    onToggleMic,
    onToggleCamera,
    onToggleScreenShare,
    onLeaveMeeting,
    onToggleCloudRecording,
    canRecord
    
}: MeetingControlsProps) {

    return (
        <div className="flex w-full items-center justify-center gap-3 border-t border-white/10 bg-gray-950 px-4 py-5">

            {/* Microphone */}
            <button
                type="button"
                onClick={onToggleMic}
                className={`flex h-12 w-12 items-center justify-center rounded-full text-white transition ${
                    isMicOn
                        ? "bg-gray-700 hover:bg-gray-600"
                        : "bg-red-600 hover:bg-red-700"
                }`}
                title={isMicOn ? "Mute microphone" : "Unmute microphone"}
            >
                {isMicOn ? <Mic size={20} /> : <MicOff size={20} />}
            </button>

            {/* Camera */}
            <button
                type="button"
                onClick={onToggleCamera}
                className={`flex h-12 w-12 items-center justify-center rounded-full text-white transition ${
                    isCameraOn
                        ? "bg-gray-700 hover:bg-gray-600"
                        : "bg-red-600 hover:bg-red-700"
                }`}
                title={isCameraOn ? "Turn camera off" : "Turn camera on"}
            >
                {isCameraOn ? <Video size={20} /> : <VideoOff size={20} />}
            </button>

            {/* Screen Sharing */}
            <button
                type="button"
                onClick={onToggleScreenShare}
                className={`flex h-12 w-12 items-center justify-center rounded-full text-white transition ${
                    isScreenSharing
                        ? "bg-indigo-600 hover:bg-indigo-700"
                        : "bg-gray-700 hover:bg-gray-600"
                }`}
                title={isScreenSharing ? "Stop screen sharing" : "Share screen"}
            >
                <MonitorUp size={20} />
            </button>

            {/* Cloudinary Video Recording */}
            {canRecord && (
                <button
                    type="button"
                    onClick={onToggleCloudRecording}
                    disabled={isUploadingRecording}
                    className={`flex h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        isCloudRecording
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-gray-700 hover:bg-gray-600"
                    }`}
                    title={
                        isUploadingRecording
                            ? "Uploading recording"
                            : isCloudRecording
                                ? "Stop video recording"
                                : "Start video recording"
                    }
                >
                    {isUploadingRecording ? (
                        <>
                            <LoaderCircle size={18} className="animate-spin" />
                            Uploading...
                        </>
                    ) : isCloudRecording ? (
                        <>
                            <Square size={16} />
                            Stop Recording
                        </>
                    ) : (
                        <>
                            <Circle size={16} className="text-red-400" />
                            Start Recording
                        </>
                    )}
                </button>
            )}

            {/* Leave Meeting */}
            <button
                type="button"
                onClick={onLeaveMeeting}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white transition hover:bg-red-700"
                title="Leave meeting"
            >
                <PhoneOff size={20} />
            </button>

        </div>
    );

}