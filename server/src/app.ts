import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import express from "express";
import http from "node:http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cors from "cors";
//@types
import type { Request, Response } from "express";

// File imports
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import generalRoomRoutes from "./routes/generalRoomRoutes.js";
import connectToMongoDB from "./mongoDB/connectToMongodb.js";

// Initialize dotenv
dotenv.config();

// Variables
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: `${process.env.CLIENT_URL}`,
  },
});

const PORT = process.env.PORT || 8080;
const MONGODB_URI = process.env.MONGODB_URI || "";

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: `${process.env.CLIENT_URL}`,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Route handlers
app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/chat", messageRoutes);
app.use("/notification", notificationRoutes);
app.use("/generalroom", generalRoomRoutes);

// Error handling middleware
app.use((err: any, req: Request, res: Response) => {
  console.error(err);
  const statusCode = err.statusCode || 400;
  const errorMessage = err.message || "Something went wrong";
  res.status(statusCode).json({ error: errorMessage });
});

const userSocketMap = new Map<string, string>();

const getReceiverSocketid = (recieverId: string) => {
  return userSocketMap.get(recieverId);
};

// Socket.IO connection
io.on("connection", (socket) => {
  console.log("A user connected", socket.id);

  const { userId } = socket.handshake.query;

  if (typeof userId === "string") userSocketMap.set(userId, socket.id);

  io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));

  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);

    if (typeof userId === "string") userSocketMap.delete(userId);

    io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));
  });
});

// Start server and connect to MongoDB
server.listen(PORT, async () => {
  await connectToMongoDB(MONGODB_URI);
  console.log(`Server running on port ${PORT}`);
});

export { io, getReceiverSocketid, userSocketMap };
