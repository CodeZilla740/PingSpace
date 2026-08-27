import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "../store/useUserStore";
import "./JoinPage.css";

function JoinPage() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState<"" | "general" | "programming">("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const setStoreUsername = useUserStore(
    (state) => state.setUsername
  );

  const setActiveRoom = useUserStore(
    (state) => state.setActiveRoom
  );

  const isFormValid = username.trim().length > 0 && username.trim().length <= 20 && room !== "";

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedUsername = username.trim();

    if (!trimmedUsername || !room) {
      setError("Please enter your name and choose a room.");
      return;
    }

    if (trimmedUsername.length > 20) {
      setError("Your name must be 20 characters or less.");
      return;
    }

    setError("");

    setStoreUsername(trimmedUsername);
    setActiveRoom(room);

    navigate("/chat");
  };

  return (
    <div className="join-page bg-light">
      <div className="card border-0 shadow-lg join-card">
        <div className="card-body p-4 p-md-5">
          
          {/* Logo / Branding */}
          <div className="text-center mb-4">
            <div className="pingspace-logo d-inline-flex align-items-center justify-content-center bg-primary text-white rounded-circle mb-3">
              💬
            </div>

            <h1 className="h2 fw-bold mb-2">PingSpace</h1>

            <p className="text-muted mb-0">
              Join a room and start the conversation.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {/* Join Form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="username" className="form-label fw-semibold">
                Your Name
              </label>

              <input
                id="username"
                type="text"
                className="form-control form-control-lg"
                placeholder="Enter your name"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                maxLength={20}
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold d-block mb-3">
                Choose a Room
              </label>

              <div className="room-options">
                <button
                  type="button"
                  className={`room-card ${
                    room === "general" ? "room-card-active" : ""
                  }`}
                  onClick={() => setRoom("general")}
                >
                  <span className="room-icon">💬</span>

                  <span className="room-content">
                    <span className="room-name">General</span>
                    <span className="room-description">
                      Chat about anything and everything
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  className={`room-card ${
                    room === "programming" ? "room-card-active" : ""
                  }`}
                  onClick={() => setRoom("programming")}
                >
                  <span className="room-icon">💻</span>

                  <span className="room-content">
                    <span className="room-name">Programming</span>
                    <span className="room-description">
                      Discuss code, development, and technology
                    </span>
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-100"
              disabled={!isFormValid}
            >
              Join Conversation →
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-muted small mt-4 mb-0">
            Connect. Share. Collaborate.
          </p>
        </div>
      </div>
    </div>
  );
}

export default JoinPage;