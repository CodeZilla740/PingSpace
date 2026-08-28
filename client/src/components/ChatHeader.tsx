import type { ConnectionStatus } from "../types/chat";

interface ChatHeaderProps {
username: string;
connectionStatus: ConnectionStatus;
onLeaveChat: () => void;
}

function ChatHeader({
username,
connectionStatus,
onLeaveChat,
}: ChatHeaderProps) {
    return ( 
        <header className="chat-header"> <div className="d-flex align-items-center justify-content-between"> <div> <h1 className="h4 fw-bold mb-0">
        💬 PingSpace </h1>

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

                    {connectionStatus === "connecting" &&
                    "Connecting..."}

                    {connectionStatus === "disconnected" &&
                    "Disconnected"}
                </span>
                </div>
            </div>

            <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={onLeaveChat}
            >
                Leave Chat
            </button>
            </div>
        </div>
        </header>

    );
}

export default ChatHeader;
