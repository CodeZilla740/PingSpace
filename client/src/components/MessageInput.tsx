import { useEffect, useRef, useState } from "react";
import "./MessageInput.css";

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  onTyping: () => void;
  onStopTyping: () => void;
  disabled?: boolean;
}

function MessageInput({ onSendMessage, onTyping, onStopTyping, disabled = false }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const isTypingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const trimmedMessage = message.trim();

  const sendMessage = () => {
    if (!trimmedMessage) {
      return;
    }

    onSendMessage(trimmedMessage);

    setMessage("");

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    if (isTypingRef.current) {
      onStopTyping();
      isTypingRef.current = false;
    }
  };

  const handleMessageChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const value = event.target.value;

    setMessage(value);

    if (!value.trim()) {
      if (isTypingRef.current) {
        onStopTyping();
        isTypingRef.current = false;
      }

      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }

      return;
    }

    if (!isTypingRef.current) {
      onTyping();
      isTypingRef.current = true;
    }

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }

    typingTimerRef.current = setTimeout(() => {
      onStopTyping();
      isTypingRef.current = false;
    }, 1000);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    sendMessage();
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      sendMessage();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="message-input-form">
      <div className="message-input-wrapper">
        <textarea
          className="form-control message-input"
          placeholder={
            disabled
              ? "Waiting for connection..."
              : "Type your message..."
          }
          value={message}
          maxLength={500}
          rows={1}
          disabled={disabled}
          onChange={handleMessageChange}
          onKeyDown={handleKeyDown}
        />

        <button
          type="submit"
          className="btn btn-primary message-send-button"
          disabled={!trimmedMessage || disabled}
        >
          Send
        </button>
      </div>

      <div className="message-input-footer">
        <span>Enter to send · Shift + Enter for a new line</span>

        <span>{message.length}/500</span>
      </div>
    </form>
  );
}

export default MessageInput;