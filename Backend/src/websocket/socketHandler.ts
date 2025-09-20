import { Server } from "socket.io";
import { updateLocations } from "../services/locationService";

export default function initLocationSocket(io: Server) {
  console.log("🛰️ Socket.IO server initialized for localhost connections");
  
  io.on("connection", (socket) => {
    console.log(`🔗 Client connected to localhost:4000 - Socket ID: ${socket.id}`);
    console.log(`👥 Total connected clients: ${io.engine.clientsCount}`);

    // Send location updates every 3 seconds to this client
    const interval = setInterval(() => {
      const data = updateLocations();
      socket.emit("locationUpdate", data);
      console.log(`📡 Sent location update to ${socket.id}`);
    }, 3000);

    socket.on("disconnect", (reason) => {
      console.log(`❌ Client disconnected from localhost:4000 - Socket ID: ${socket.id}, Reason: ${reason}`);
      console.log(`👥 Remaining connected clients: ${io.engine.clientsCount}`);
      clearInterval(interval);
    });

    // Send initial location data immediately upon connection
    const initialData = updateLocations();
    socket.emit("locationUpdate", initialData);
    console.log(`🚀 Sent initial location data to ${socket.id}`);
  });
}
