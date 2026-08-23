import { io, type Socket } from "socket.io-client";

const SERVER_URL = "http://localhost:3000";

export function createSocket(username: string): Socket {
  return io(SERVER_URL, {
    auth: {
      username,
    },
  });
}