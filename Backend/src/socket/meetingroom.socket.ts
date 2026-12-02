import type{ Server, Socket } from "socket.io";
import mongoose from "mongoose";
import Meeting from "../models/meeting.model.js";
import MeetingParticipant from "../models/meetingParticipant.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";


const registerMeetingHandlers = (
    io: Server,
    socket: Socket
): void =>{
    socket.on("meeting:join", async (data: { meetingId?: string })=>{

        console.log("Received meeting:join event:", data);
        try {
            const{ meetingId } = data ?? {};

            if(typeof meetingId !== "string" || !meetingId.trim()){

                socket.emit("meeting:error",{
                    message: "Meeting ID is required"
                });
                return;
            }

            const meeting = await Meeting.findOne({
                meetingId: meetingId.trim()
            }).lean()

            console.log("Meeting lookup result:", meeting ? "Found" : "Not found");

            if(!meeting){
                console.log("Emitting meeting:error: Meeting not found");
                socket.emit("meeting:error",{
                    message: "Meeting not found"
                });
                return;
            }

            if(meeting.status === "completed" || meeting.status === "cancelled"){
                socket.emit("meeting:error", {
                    message: "This meeting is no longer available"
                });
                return;
            }

            const userId = socket.userId;

            if(!userId || !mongoose.isValidObjectId(userId)){
                socket.emit("meeting:error",{
                    message: "Invalid authenticated user"
                });
                return;
            }

            const isHost = meeting.host.toString() === userId;

            const isParticipant = meeting.participants.some(
                participant => participant.toString() === userId
            );

            if(!isHost && !isParticipant){
                socket.emit("meeting:error",{
                    message: "You dont have access to this meeting"
                });
                return;
            }

            const participantRecord = await MeetingParticipant.findOne({
                meeting: meeting._id,
                user: userId
            }).lean();

            if(!isHost && (!participantRecord || participantRecord.status !== "joined")){
                socket.emit("meeting:error",{
                    message: "Join the meeting through the meeting API first"
                });
                return;
            }

            const roomName = `meeting:${meeting.meetingId}`;

            await socket.join(roomName);

            socket.emit("meeting:joined",{
                meetingId: meeting.meetingId,
                room: roomName,
                status: meeting.status
            });

            const roomSockets = await io.in(roomName).fetchSockets();

            console.log(
                "Room socket details:",
                roomSockets.map((roomSocket) => ({
                    socketId: roomSocket.id,
                    userId: roomSocket.data.userId,
                    rooms: [...roomSocket.rooms],
                }))
            );

            const participantIds = [...new Set(
                roomSockets
                    .map((roomSocket) => roomSocket.data.userId)
                    .filter((userId): userId is string => Boolean(userId))
            )];

            const users = await User.find({
                _id: {$in: participantIds}
            })
                .select("_id name avatar")
                .lean()

            console.log("Participant IDs:", participantIds);
            console.log("Users fetched from database:", users);
            
            const participants = users.map((user) =>({
                userId: user._id.toString(),
                name: user.name,
                avatar: user.avatar,
                isHost: user._id.toString() === meeting.host.toString()
            }));

            socket.emit("meeting:participants",{
                meetingId: meeting.meetingId,
                participants
            })

            
            console.log("Socket rooms after join:", [...socket.rooms]);
            console.log("Expected room:", roomName);

            const joinedUser = await User.findById(userId).select("_id name avatar").lean();

            if (joinedUser){
                socket.to(roomName).emit("meeting:user-joined", {
                    userId: joinedUser._id.toString(),
                    name: joinedUser.name,
                    avatar: joinedUser.avatar,
                    isHost: joinedUser._id.toString() === meeting.host.toString()
                });
            }
            

        } catch (error) {
           console.error("Socket meeting:join error:", error);
           
           socket.emit("meeting:error",{
            message: "Unable to join meeting"
           });
        }
    });

    socket.on("meeting:leave", async(data:{ meetingId?: string}) =>{
        try{
            const { meetingId } = data ?? {};

            if(typeof meetingId !== "string" || !meetingId.trim()){
                socket.emit("meeting:error",{
                    message: "Meeting ID is required"
                });
                return;
            }

            const roomName = `meeting:${meetingId.trim()}`;

            console.log("Socket rooms before leave:", [...socket.rooms]);
            console.log("Expected room before leave:", roomName);

            if(!socket.rooms.has(roomName)){
                socket.emit("meeting:error",{
                    message :"You are not in  this meeting room"
                });
                return;
            }

            socket.to(roomName).emit("meeting:user-left", {
                meetingId: meetingId.trim(),
                userId: socket.userId
            });

            await socket.leave(roomName);

            socket.emit("meeting:left",{
                meetingId: meetingId.trim()
            });


        } catch(error){
            console.error("Socket meeting :leave error:", error);

            socket.emit("meeting:error",{
                message: "Unable to leave meeting"
            });

        }
    });

    socket.on("meeting:mic-status", async(data: { meetingId?: string; isMicOn?: boolean }) => {

        try {
            const { meetingId, isMicOn } = data ?? {};

            if (
                typeof meetingId !== "string" ||
                !meetingId.trim() ||
                typeof isMicOn !== "boolean"
            ) {
                socket.emit("meeting:error", {
                    message: "Invalid microphone status data"
                });
                return;
            }

            const roomName = `meeting:${meetingId.trim()}`;

            if (!socket.rooms.has(roomName)) {
                socket.emit("meeting:error", {
                    message: "Join the meeting before updating microphone status"
                });
                return;
            }

            socket.to(roomName).emit("meeting:mic-status", {
                userId: socket.userId,
                isMicOn
            });

        } catch (error) {
            console.error("Socket microphone status error:", error);
        }
    });

    socket.on("chat:send", async(data:{ meetingId?: string; content?: string}) =>{
        try {
            const { meetingId, content } = data ?? {};

            if(typeof meetingId !== "string" || !meetingId.trim()){
               socket.emit("chat:error", {
                meesage: "Meeting ID is required"
               });
               return;
            }

            if(typeof content !== "string" || !content.trim() || content.trim().length > 5000){
                socket.emit("chat:error", {
                    message: "Message must contain 1-5000 characters"
                });
                return;
            }

            const userId = socket.userId;

            if(!userId || !mongoose.isValidObjectId(userId)){
                socket.emit("chat:error", {
                    message: "Inavlid authenticated user"
                });
                return;
            }

            const meeting = await Meeting.findOne({
                meetingId: meetingId.trim()
            }).lean();

            if(!meeting || meeting.status === "completed" || meeting.status === "cancelled"){
                socket.emit("chat:error", {
                    message: "Meeting not found or unavailable"
                });
                return;
            }

            const roomName = `meeting:${meeting.meetingId}`;

            if(!socket.rooms.has(roomName)){
                socket.emit("chat:error",{
                    message: "Join the meeting before sending messages"
                });
                return;
            } 

            const isHost = meeting.host.toString() === userId;
            
            const isParticipant = meeting.participants.some(
                (participant) => participant.toString() === userId
            );

            if(!isHost && ! isParticipant){
                socket.emit("chat:error",{
                    message: "You dont have access to this meeting"
                });
                return
            }

            const participantRecord = await MeetingParticipant.findOne({
                meeting: meeting._id,
                user: userId
            }).lean();

            if(!isHost && (!participantRecord || participantRecord.status !== "joined" )){
                socket.emit("chat:error",{
                    message: "Join the meeting through the meeting API first"
                });
                return;
            }

            const savedMessage = await Message.create({
                meeting: meeting._id,
                sender: new mongoose.Types.ObjectId(userId),
                content: content.trim(),
                readBy: [new mongoose.Types.ObjectId(userId)]
            });

            const senderUser = await User.findById(userId).select("name").lean();

            const messagePayload = {
                _id: savedMessage._id.toString(),
                meetingId: meeting.meetingId,
                sender:userId,
                senderName: senderUser?.name ?? "Participant",
                content: savedMessage.content,
                readBy: savedMessage.readBy.map((id)=> id.toString()),
                createdAt: savedMessage.createdAt
            };

            socket.to(roomName).emit(
                "chat:message",
                messagePayload
            );

            socket.emit("chat:message", messagePayload);

        } catch (error) {
           console.error("Socket chat:send error:", error);
           
           socket.emit("chat:error",{
            message: "Unable to send message"
           });
        }
    });

    socket.on("chat:history", async(data:{ meetingId?: string; limit?: number })=>{
        console.log("Received chat:history event:", data);
        try {
            const { meetingId, limit = 50 } = data ?? {};

            if(typeof meetingId !== "string" || !meetingId.trim()){

                socket.emit("chat:error", {
                    message: "Meeting ID is required"
                });
                return;
            }

            const userId = socket.userId;

            if(!userId || !mongoose.isValidObjectId(userId)){
                socket.emit("chat:error",{
                    message: "Invalid authenticated user"
                });
                return;
            }

            const meeting = await Meeting.findOne({
                meetingId:meetingId.trim()
            }).lean();

            if(!meeting){
                socket.emit("chat:error", {
                    message: "Meeting not found"
                });
                return;
            }

            const roomName = `meeting:${meeting.meetingId}`;

            if(!socket.rooms.has(roomName)){
                socket.emit("chat:error",{
                    message: "Join the meeting before retrieving chat history"
                });
                return;
            }

            const isHost = meeting.host.toString() === userId;

            const isParticipant = meeting.participants.some(
                (participant) => participant.toString() === userId
            );

            if(!isHost && !isParticipant){
                socket.emit("chat:error", {
                    message: "You dont have access to this meeting"
                });
                return;
            }

            if(!Number.isInteger(limit) || limit < 1 || limit > 100){
                socket.emit("chat:error",{
                    message: "Limit must be between 1 to 100"
                });
                return;
            }

            const messages = await Message.find({
                meeting: meeting._id
            })
            .sort({createdAt: -1, _id: -1})
            .limit(limit)
            .lean();

            const senderIds = [
                ...new Set(messages.map((message) => message.sender.toString()))
            ];

            const senderUsers = await User.find({
                _id: { $in: senderIds }
            })
                .select("_id name")
                .lean();

            const senderNameMap = new Map(
                senderUsers.map((user) => [
                    user._id.toString(),
                    user.name
                ])
            );

            const history = messages.reverse().map((message)=>{

                const senderId = message.sender.toString();

                return{
                    _id: message._id.toString(),
                    meetingId: meeting.meetingId,
                    sender: senderId,
                    senderName: senderNameMap.get(senderId) ?? "Participant",
                    content: message.content,
                    readBy: message.readBy.map((id)=> id.toString()),
                    createdAt: message.createdAt
                }
            });

            console.log("Sedig chat history:", history.length);

            socket.emit("chat:history",{
                meetingId: meeting.meetingId,
                message: history
            });

        } catch (error) {
            console.error("Socket chat:history error:", error);

            socket.emit("chat:error", {
                message: "Unable to retrieve chat history"
            });
        }
    });

    socket.on("chat:typing", async(data:{ meetingId?: string; isTyping?: boolean})=>{
        try {
            const { meetingId, isTyping } = data ?? {};

            if(typeof meetingId !== "string" || !meetingId.trim()){
                socket.emit("chat:error", {
                    message: "Meeting ID is required"
                });
                return;
            }

            if(typeof isTyping !== "boolean"){
                socket.emit("chat:error",{
                    message: "isTyping must be boolean"
                });
                return;
            }

            const userId = socket.userId;

            if(!userId || !mongoose.isValidObjectId(userId)){
                socket.emit("chat:error", {
                    message: "Invalid authenticated user"
                });
                return;
            }

            const meeting = await Meeting.findOne({
                meetingId: meetingId.trim()
            }).lean();

            if(!meeting || meeting.status === "completed" || meeting.status === "cancelled"){
                socket.emit("chat:error", {
                    message: "Meeting not found or unavailable"
                });
                return;
            }

            const roomName = `meeting:${ meeting.meetingId }`;

            if(!socket.rooms.has(roomName)){
                socket.emit("chat:error",{
                    message: "Join the meeting before sending typing updates"
                });
                return;
            }

            const isHost = meeting.host.toString() === userId;

            const isParticipant = meeting.participants.some(
                (participant) => participant.toString() === userId
            );

            if(!isHost && !isParticipant){
                socket.emit("chat:error", {
                    message: "You do nit have access to this meeting"
                });
                return;
            }

            socket.to(roomName).emit("chat:typing", {
                meetingId: meeting.meetingId,
                userId,
                isTyping
            });
        } catch (error) {
            console.error("Socket chat:typing error:", error);
            
            socket.emit("chat:error",{
                message: "Unable to update typinf status"
            });
        }
    });

    socket.on("chat:read", async(data:{ meetingId?: string; messageId?: string})=>{
        try {
            const { meetingId, messageId } = data ?? {};

            if(typeof meetingId !== "string" || !meetingId.trim()){
                socket.emit("chat:error", {
                    messsage: "Meeting ID is required"
                });
                return;
            }

            if(typeof messageId !== "string" || !mongoose.isValidObjectId(messageId)){
                socket.emit("chat:error",{
                    message: "Valid message ID is required"
                });
                return;
            }

            const userId = socket.userId;

            if(!userId || !mongoose.isValidObjectId(userId)){
                socket.emit("chat:error", {
                    message: "Invalid authenticated user"
                });
                return;
            }

            const meeting = await Meeting.findOne({
                meetingId: meetingId.trim()
            }).lean();

            if(!meeting || meeting.status === "completed" || meeting.status === "cancelled"){
                socket.emit("chat:error", {
                    messsage: "Meeting not found or unavaible"
                });
                return
            }

            const roomName = `meeting:${ meeting.meetingId}`;

            if(!socket.rooms.has(roomName)){
                socket.emit("chat:error", {
                    message: "Join the meeting before reading messages"
                });
                return;
            }

            const isHost = meeting.host.toString() === userId;

            const isParticipant = meeting.participants.some(
                (participant) => participant.toString() === userId
            );

            if(!isHost && !isParticipant){
                socket.emit("chat:error",{
                    message: "You dont have access to this meeting"
                });
                return;
            }

            const message = await Message.findOne({
                _id: messageId,
                meeting: meeting._id
            });

            if(!message){
                socket.emit("chat:error", {
                    message: "Messaage not found in this meeting"
                });
                return;
            }

            await Message.updateOne(
                { _id: message._id },
                {
                    $addToSet:{
                        readBy: new mongoose.Types.ObjectId(userId)
                    }
                }
            );

            socket.to(roomName).emit("chat:read",{
                meetingId: meeting.meetingId,
                messageId: message._id.toString(),
                userId
            });

            socket.emit("chat:read:confirmed",{
                meetingId: meeting.meetingId,
                messageId: message._id.toString()
            });
        } catch (error) {
            console.error("ocet chat:read error:", error);

            socket.emit("chat:error",{
                message: "Unable to mark message as read"
            });
        }
    });


};

export default registerMeetingHandlers;