import { useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";
import { createSocket } from "../socket/socket";
import { useUserStore } from "../store/useUserStore";
import type { ConnectionStatus, Message, Room } from "../types/chat";
import { ROOMS } from "../constants/rooms";
import ChatHeader from "../components/ChatHeader";
import RoomSwitcher from "../components/RoomSwitcher";
import OnlineUsers from "../components/OnlineUsers";
import RoomInfo from "../components/RoomInfo";
import "./ChatPage.css";

function ChatPage() {
  const username = useUserStore((state) => state.username);
  const activeRoom = useUserStore((state) => state.activeRoom);
  const resetUser = useUserStore((state) => state.resetUser);
  const setActiveRoom = useUserStore(
    (state) => state.setActiveRoom
  );

  const navigate = useNavigate();

  const [messages, setMessages] = useState<Message[]>([]);

  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("connecting");

  const [connectionError, setConnectionError] = useState("");

  const [roomUserCount, setRoomUserCount] = useState(0);

  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  const [typingUser, setTypingUser] = useState<string | null>(null);

  const [isRoomLoading, setIsRoomLoading] = useState(false);

  const socketRef = useRef<Socket | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeRoomRef = useRef<Room | "">(activeRoom);

  useEffect(() => {
    // Prevent direct access to /chat without joining first
    if (!username || !activeRoom) {
      navigate("/join");
      return;
    }

    const socket = createSocket(username);

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Connected to Socket.IO server:", socket.id);

      setConnectionStatus("connected");
      setConnectionError("");

      const room = activeRoomRef.current;

      if (room) {
        socket.emit("join room", room);
      }
    });

    socket.on("chat history", (history: Message[]) => {
      console.log("Chat history received:", history);

      setMessages(history);
      setIsRoomLoading(false);
    });

    socket.on("room user count", (count: number) => {
      setRoomUserCount(count);
    });

    socket.on("online users", (users: string[]) => {
      setOnlineUsers(users);
    });

    socket.on("chat message", (message: Message) => {
      setMessages((currentMessages) => [
        ...currentMessages,
        message,
      ]);
    });

    socket.on("typing", (username: string) => {
      setTypingUser(username);
    });

    socket.on("stop typing", (username: string) => {
      setTypingUser((currentUser) => {
        if (currentUser === username) {
          return null;
        }

        return currentUser;
      });
    });

    socket.on("connect_error", (error) => {
      console.error("Connection error:", error.message);
      setConnectionStatus("disconnected");
      setConnectionError("Unable to connect to the chat server.");
    });

    socket.on("disconnect", () => {
      console.log("Disconnected from Socket.IO server");

      setConnectionStatus("disconnected");
    });

    return () => {
      console.log("Disconnecting socket");

      socket.disconnect();
      socketRef.current = null;
    };
  }, [username, navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    activeRoomRef.current = activeRoom;
  }, [activeRoom]);

  const handleSendMessage = (message: string): Promise<string | null> => {
    return new Promise((resolve) => {
      const socket = socketRef.current;

      if (!socket || !socket.connected) {
        console.error("Socket is not connected");
        resolve("Unable to connect to the chat server.");
        return;
      }

      socket.timeout(5000).emit(
        "chat message",
        message,
        (error: Error | null) => {
          if (error) {
            console.error(
              "Error occurred while sending message:",
              error
            );

            resolve("Message could not be sent. Please try again.");
          } else {
            console.log("Server acknowledged the message");

            resolve(null);
          }
        }
      );
    });
  };

  const handleLeaveChat = () => {
    const socket = socketRef.current;

    if (socket?.connected) {
      socket.emit("stop typing");
      socket.disconnect();
    }

    resetUser();

    navigate("/join");
  };

  const handleTyping = () => {
    const socket = socketRef.current;

    if (!socket || !socket.connected) {
      return;
    }

    socket.emit("typing");
  };

  const handleStopTyping = () => {
    const socket = socketRef.current;

    if (!socket || !socket.connected) {
      return;
    }

    socket.emit("stop typing");
  };

  const handleRoomChange = (room: Room) => {
    if (room === activeRoom) {
      return;
    }

    const socket = socketRef.current;

    if (!socket || !socket.connected) {
      return;
    }

    activeRoomRef.current = room;

    setIsRoomLoading(true);

    setMessages([]);
    setTypingUser(null);
    setRoomUserCount(0);
    setOnlineUsers([]);
    setActiveRoom(room);

    socket.emit("join room", room);
  };

  return (
    <div className="chat-page">
      {/* Header */}
      <ChatHeader
        username={username}
        connectionStatus={connectionStatus}
        onLeaveChat={handleLeaveChat}
      />

      {/* Main Chat Area */}
      <main className="chat-main">
        {connectionError && (
          <div className="alert alert-danger py-2" role="alert">
            {connectionError}
          </div>
        )}

        <RoomSwitcher
          rooms={ROOMS}
          activeRoom={activeRoom || ROOMS[0]}
          disabled={connectionStatus !== "connected"}
          onRoomChange={handleRoomChange}
        />

        <RoomInfo
          room={activeRoom}
          userCount={roomUserCount}
        />

        <OnlineUsers
          users={onlineUsers}
          currentUsername={username}
        />

        {/* Messages */}
        <div className="chat-messages">
          {isRoomLoading ? (
            <div className="room-loading">
              Loading room...
            </div>
          ) : (
            <MessageList messages={messages} />
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="chat-input-container">
          {typingUser && (
            <div className="typing-indicator">
              {typingUser} is typing...
            </div>
          )}

          <MessageInput
            onSendMessage={handleSendMessage}
            onTyping={handleTyping}
            onStopTyping={handleStopTyping}
            disabled={connectionStatus !== "connected" || isRoomLoading}
          />
        </div>
      </main>
    </div>
  );
}

export default ChatPage;