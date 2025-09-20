import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

export interface LocationData {
  drones: Array<{
    id: string;
    lat: number;
    lng: number;
    status: string;
  }>;
  soldiers: Array<{
    id: string;
    lat: number;
    lng: number;
    status: string;
  }>;
}

// Single localhost backend URL for Socket.IO connection
const LOCALHOST_BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

export function useLocationData() {
  const [data, setData] = useState<LocationData | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    console.log(`🔗 Connecting to single localhost backend: ${LOCALHOST_BACKEND}`);
    
    // Create single Socket.IO connection to localhost
    const socketConnection: Socket = io(LOCALHOST_BACKEND, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    setSocket(socketConnection);

    socketConnection.on("connect", () => {
      console.log(`✅ Connected to localhost backend: ${LOCALHOST_BACKEND}`);
      console.log(`📡 Socket ID: ${socketConnection.id}`);
      setIsConnected(true);
    });

    socketConnection.on("disconnect", (reason) => {
      console.log(`❌ Disconnected from localhost backend: ${reason}`);
      setIsConnected(false);
    });

    socketConnection.on("reconnect", (attemptNumber) => {
      console.log(`🔄 Reconnected to localhost backend (attempt ${attemptNumber})`);
      setIsConnected(true);
    });

    socketConnection.on("locationUpdate", (locationData: LocationData) => {
      console.log(`📍 Received location update:`, locationData);
      setData(locationData);
    });

    // Fetch initial data from single localhost endpoint
    fetch(`${LOCALHOST_BACKEND}/markers`)
      .then(response => response.json())
      .then(result => {
        console.log(`📊 Initial data fetched from ${LOCALHOST_BACKEND}:`, result);
        if (result.success) {
          setData(result.data);
        }
      })
      .catch(error => {
        console.error(`❌ Failed to fetch initial data from ${LOCALHOST_BACKEND}:`, error);
      });

    return () => {
      console.log(`🔌 Disconnecting from localhost backend...`);
      socketConnection.disconnect();
    };
  }, []);

  return { data, isConnected, socket };
}