import type { Message } from "../types/chat";
import { useUserStore } from "../store/useUserStore";
import "./MessageList.css";

interface MessageListProps {
  messages: Message[];
}

function MessageList({ messages }: MessageListProps) {
  const username = useUserStore((state) => state.username);

  if (messages.length === 0) {
    return (
      <div className="empty-messages">
        <div className="empty-messages-icon">💬</div>

        <h3>No messages yet</h3>

        <p>
          Start the conversation and send the first message!
        </p>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message) => {
        const isOwnMessage = message.username === username;

        return (
          <div
            key={message.id}
            className={`message-wrapper ${
              isOwnMessage ? "own-message" : "other-message"
            }`}
          >
            {!isOwnMessage && (
              <span className="message-username">
                {message.username}
              </span>
            )}

            <div className="message-bubble">
              {message.content}
            </div>
            
            {message.created_at && (
                <span className="message-time">
                    {new Date(message.created_at).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                    })}
                </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default MessageList;