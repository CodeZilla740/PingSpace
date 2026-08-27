const express = require("express");
const { createServer } = require("http");
const path = require("path");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");
import { Server } from "socket.io";
import type { Database } from "sqlite";
import type { Request, Response } from "express";
import type { Socket } from "socket.io";

type Room = "general" | "programming";

interface Message {
  id: number;
  username: string;
  content: string;
  room: string;
  created_at: string;
}

interface ServerToClientEvents {
  "chat message": (message: Message) => void;
  "chat history": (history: Message[]) => void;
  "typing": (username: string) => void;
  "stop typing": (username: string) => void;
  "room user count": (count: number) => void;
  "online users": (users: string[]) => void;
}

interface ClientToServerEvents {
  "join room": (room: string) => void;

  "chat message": (
    message: string,
    callback: () => void
  ) => void;

  "typing": () => void;
  "stop typing": () => void;
}

interface InterServerEvents {
}

interface SocketData {
  username: string;
  room?: Room;
}

let db: Database;

const app = express();

const server = createServer(app);

const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>(server, {
  connectionStateRecovery: {},

  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

function isValidRoom(room: string): room is Room {
  return room === "general" || room === "programming";
}

io.use((socket: Socket, next: (err?: Error) => void) => {
  const username = socket.handshake.auth.username;

  if (typeof username !== "string") {
    return next(new Error("Username is required"));
  }

  const trimmedUsername = username.trim();

  if (!trimmedUsername) {
    return next(new Error("Username cannot be empty"));
  }

  if (trimmedUsername.length > 20) {
    return next(
      new Error("Username must be 20 characters or less")
    );
  }

  socket.data.username = trimmedUsername;

  next();
});

app.get("/", (req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, "../public/index.html"));
});

async function updateRoomUserCount(room: Room) {
  const sockets = await io.in(room).fetchSockets();

  io.to(room).emit("room user count", sockets.length);
}

async function updateOnlineUsers(room: Room) {
  const sockets = await io.in(room).fetchSockets();

  const users = sockets.map((socket) => socket.data.username);

  io.to(room).emit("online users", users);
}

io.on("connection", async (socket: Socket) => {
  console.log("A user connected");

  socket.on("join room", async (room: string) => {
    if (!isValidRoom(room)) {
      console.log(`Invalid room: ${room}`);
      return;
    }

    if (socket.data.room) {
      const previousRoom = socket.data.room;

      await socket.leave(previousRoom);

      console.log(
        `${socket.data.username} left room: ${previousRoom}`
      );

      await updateRoomUserCount(previousRoom);
      await updateOnlineUsers(previousRoom);
    }

    await socket.join(room);

    socket.data.room = room;

    console.log(`${socket.data.username} joined room: ${room}`);

    await updateRoomUserCount(room);
    await updateOnlineUsers(room);
    const messages = await db.all(
    "SELECT * FROM messages WHERE room = ? ORDER BY id ASC",room
    );

    socket.emit("chat history", messages);
  });

  if (socket.recovered) {
    console.log("Connection successfully recovered");
  }

  socket.on("chat message", async (message: string, callback) => {
    if (typeof message !== "string") {
      return callback();
    }

    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return callback();
    }

    if (trimmedMessage.length > 1000) {
      return callback();
    }

    if (!socket.data.room) {
      return callback();
    }
    
    
    console.log("Message received:", message);

    if (!socket.data.room) {
      return callback();
    }
    
    const createdAt = new Date().toISOString();

    const result = await db.run(
      `INSERT INTO messages
      (content, room, username, created_at)
      VALUES (?, ?, ?, ?)`,
      trimmedMessage,
      socket.data.room,
      socket.data.username,
      createdAt
    );

    if (result.lastID === undefined) {
      return callback();
    }

    const newMessage: Message = {
      id: result.lastID,
      username: socket.data.username,
      content: trimmedMessage,
      room: socket.data.room,
      created_at: createdAt
    };

    io.to(socket.data.room).emit("chat message", newMessage);
    callback();
  });

  socket.on("typing", () => {
    if (!socket.data.room) {
      return;
    }

    socket.to(socket.data.room).emit(
      "typing",
      socket.data.username
    );
  });

  socket.on("stop typing", () => {
    if (!socket.data.room) {
      return;
    }

    socket.to(socket.data.room).emit(
      "stop typing",
      socket.data.username
    );
  });

  socket.on("disconnect", async () => {
    console.log("A user disconnected");

    if (socket.data.room) {
      await updateRoomUserCount(socket.data.room);
      await updateOnlineUsers(socket.data.room);
    }
  });
});

async function main() {
  db = await open({
    filename: "chat.db",
    driver: sqlite3.Database,
  });

  console.log("Database connected");

  await db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT
    )
  `);

    const tableInfo = await db.all("PRAGMA table_info(messages)");
    const hasRoomColumn = tableInfo.some(
      (column: { name: string }) => column.name === "room"
    );

    if (!hasRoomColumn) {
      await db.exec(`
        ALTER TABLE messages ADD COLUMN room TEXT
      `);

      console.log("Added room column to messages table");
    }

    const updatedTableInfo = await db.all("PRAGMA table_info(messages)");

    const hasUsernameColumn = updatedTableInfo.some(
      (column: { name: string }) => column.name === "username"
    );

    if (!hasUsernameColumn) {
      await db.exec(`
        ALTER TABLE messages ADD COLUMN username TEXT
      `);

      console.log("Added username column to messages table");
    }

    const finalTableInfo = await db.all("PRAGMA table_info(messages)");

    const hasCreatedAtColumn = finalTableInfo.some(
      (column: { name: string }) => column.name === "created_at"
    );

    if (!hasCreatedAtColumn) {
      await db.exec(`
        ALTER TABLE messages ADD COLUMN created_at TEXT
      `);

      console.log("Added created_at column to messages table");
    }
    
  server.listen(3000, () => {
    console.log("Server is running at http://localhost:3000");
    });
}

main().catch((error) => {
  console.error(error);
});

