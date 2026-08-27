import { useEffect, useRef, useState } from "react";
import "./MessageInput.css";

interface MessageInputProps {
  onSendMessage: (message: string) => Promise<string | null>;
  onTyping: () => void;
  onStopTyping: () => void;
  disabled?: boolean;
}

function MessageInput({ onSendMessage, onTyping, onStopTyping, disabled = false }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState("");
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

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || isSending) {
      return;
    }

    setSendError("");
    setIsSending(true);

    const error = await onSendMessage(trimmedMessage);

    setIsSending(false);

    if (error) {
      setSendError(error);
      return;
    }

    setMessage("");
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
    <>
    {sendError && (
      <div
        className="alert alert-danger py-2 mb-2"
        role="alert"
      >
        {sendError}
      </div>
    )}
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
          disabled={disabled || isSending}
        >
          {isSending ? "Sending..." : "Send"}
        </button>
      </div>

      <div className="message-input-footer">
        <span>Enter to send · Shift + Enter for a new line</span>

        <span>{message.length}/500</span>
      </div>
    </form>
    </>
  );
}

export default MessageInput;