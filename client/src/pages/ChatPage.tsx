import { useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";
import { createSocket } from "../socket/socket";
import { useUserStore } from "../store/useUserStore";
import type { Message, Room } from "../types/chat";
import { ROOMS } from "../constants/rooms";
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

  const [connectionStatus, setConnectionStatus] = useState<
    "connecting" | "connected" | "disconnected"
  >("connecting");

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

    setIsRoomLoading(true);

    setMessages([]);
    setTypingUser(null);
    setRoomUserCount(0);
    setActiveRoom(room);
    setOnlineUsers([]);

    socket.emit("join room", room);
  };

  return (
    <div className="chat-page">
      {/* Header */}
      <header className="chat-header">
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <h1 className="h4 fw-bold mb-0">
              💬 PingSpace
            </h1>

            <small className="text-muted">
              Real-time conversations
            </small>
          </div>

          <div className="d-flex align-items-center gap-3">
            <div className="text-end">
              <div className="fw-semibold">
                {username}
              </div>

              <div className="connection-status">
                <span
                  className={`status-dot status-${connectionStatus}`}
                />

                <span>
                  {connectionStatus === "connected" && "Connected"}

                  {connectionStatus === "connecting" && "Connecting..."}

                  {connectionStatus === "disconnected" && "Disconnected"}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={handleLeaveChat}
            >
              Leave Chat
            </button>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="chat-main">
        {connectionError && (
          <div className="alert alert-danger py-2" role="alert">
            {connectionError}
          </div>
        )}

        <div className="room-switcher">
          {ROOMS.map((room) => (
            <button
              key={room}
              type="button"
              className={`room-button ${
                room === activeRoom ? "active-room" : ""
              }`}
              onClick={() => handleRoomChange(room)}
              disabled={connectionStatus !== "connected"}
            >
              # {room}
            </button>
          ))}
        </div>

        <div className="chat-room-info">
          <h2 className="h4 mb-1">
            # {activeRoom}
          </h2>

          <p className="text-muted mb-0">
            {roomUserCount === 1
              ? "1 member online"
              : `${roomUserCount} members online`}
          </p>
        </div>

        <div className="online-users">
          <div className="online-users-header">
            Online — {onlineUsers.length}
          </div>

          <div className="online-users-list">
            {onlineUsers.map((user) => (
              <div key={user} className="online-user">
                <span className="online-dot" />

                <span>
                  {user}
                  {user === username && " (You)"}
                </span>
              </div>
            ))}
          </div>
        </div>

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