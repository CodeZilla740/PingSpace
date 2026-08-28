export type Room = "general" | "programming";

export interface Message {
  id: number;
  username: string;
  content: string;
  room: Room;
  created_at: string;
}

export type ConnectionStatus =
  | "connecting"
  | "connected"
  | "disconnected";