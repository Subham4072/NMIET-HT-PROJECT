// Backend/src/server.ts
import http from "http";
import { Server } from "socket.io";
import app from "./app";
import initSocket from "./websocket/socketHandler";

const PORT = 4000;
const HOST = "localhost";

const httpServer = http.createServer(app);

// Configure Socket.IO for single localhost connection
const io = new Server(httpServer, { 
  cors: { 
    origin: [`http://localhost:8084`, `http://127.0.0.1:8084`],
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// Initialize Socket.IO handlers
initSocket(io);

httpServer.listen(PORT, HOST, () => {
  console.log(`🚀 Backend server running on http://${HOST}:${PORT}`);
  console.log(`🔌 Socket.IO server ready for connections`);
  console.log(`🜠 CORS enabled for localhost:8084`);
});

