import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Layers, 
  Shield, 
  Filter, 
  Plane, 
  Users, 
  AlertTriangle,
  MapPin,
  Wifi,
  WifiOff 
} from "lucide-react";
import { useLocationData } from "@/hooks/useLocationData";

interface MapMarker {
  id: string;
  type: "drone" | "soldier";
  lat: number;
  lng: number;
  status: "active" | "warning" | "critical";
  name: string;
  lastUpdate: string;
}

// Mock data for demonstration with Mountain Forest coordinates (Himachal Pradesh)
const mockMarkers: MapMarker[] = [
  { id: "D001", type: "drone", lat: 32.2396, lng: 77.1887, status: "active", name: "Forest-Scout-1", lastUpdate: "2s ago" },
  { id: "D002", type: "drone", lat: 32.2451, lng: 77.1923, status: "warning", name: "Ridge-Patrol-2", lastUpdate: "5s ago" },
  { id: "D003", type: "drone", lat: 32.2367, lng: 77.1954, status: "active", name: "Canopy-Eye-3", lastUpdate: "3s ago" },
  { id: "S001", type: "soldier", lat: 32.2411, lng: 77.1856, status: "active", name: "Mountain-Unit-Alpha", lastUpdate: "1s ago" },
  { id: "S002", type: "soldier", lat: 32.2378, lng: 77.1901, status: "critical", name: "Forest-Team-Bravo", lastUpdate: "8s ago" },
  { id: "S003", type: "soldier", lat: 32.2423, lng: 77.1934, status: "active", name: "Ridge-Squad-Charlie", lastUpdate: "4s ago" },
];

export function FallbackMapContainer() {
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [markers, setMarkers] = useState<MapMarker[]>(mockMarkers);
  const { data: locationData, isConnected, socket } = useLocationData();

  // Update markers with real data from backend if available
  useEffect(() => {
    if (locationData?.drones || locationData?.soldiers) {
      const newMarkers: MapMarker[] = [];
      
      locationData.drones?.forEach((drone) => {
        newMarkers.push({
          id: drone.id,
          type: "drone",
          lat: drone.lat,
          lng: drone.lng,
          status: drone.status as "active" | "warning" | "critical" || "active",
          name: drone.id,
          lastUpdate: "now"
        });
      });
      
      locationData.soldiers?.forEach((soldier) => {
        newMarkers.push({
          id: soldier.id,
          type: "soldier",
          lat: soldier.lat,
          lng: soldier.lng,
          status: soldier.status as "active" | "warning" | "critical" || "active",
          name: soldier.id,
          lastUpdate: "now"
        });
      });
      
      if (newMarkers.length > 0) {
        setMarkers(newMarkers);
      }
    }
  }, [locationData]);

  // Simulate real-time updates if no backend data
  useEffect(() => {
    if (!locationData?.drones && !locationData?.soldiers) {
      const interval = setInterval(() => {
        setMarkers(prev => prev.map(marker => ({
          ...marker,
          lat: marker.lat + (Math.random() - 0.5) * 0.001,
          lng: marker.lng + (Math.random() - 0.5) * 0.001,
          lastUpdate: "0s ago",
        })));
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [locationData]);

  const getMarkerColor = (marker: MapMarker) => {
    if (marker.status === "critical") return "bg-red-500";
    if (marker.status === "warning") return "bg-yellow-500";
    return marker.type === "drone" ? "bg-blue-500" : "bg-green-500";
  };

  const normalizePosition = (lat: number, lng: number) => {
    // Convert lat/lng to percentage position on the mock map for Mountain Forest region
    const latRange = [32.23, 32.25]; // Manali mountain forest region
    const lngRange = [77.18, 77.20];
    
    const x = ((lng - lngRange[0]) / (lngRange[1] - lngRange[0])) * 80 + 10; // 10-90% range
    const y = ((latRange[1] - lat) / (latRange[1] - latRange[0])) * 80 + 10; // Inverted for screen coordinates
    
    return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Map Controls */}
      <div className="p-4 bg-card border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button variant="default" size="sm" className="transition-all">
              <Layers className="h-4 w-4 mr-2" />
              Terrain View
            </Button>
            <Button variant="outline" size="sm" className="transition-all">
              <Shield className="h-4 w-4 mr-2" />
              Forest Zones
            </Button>
            <Button variant="outline" size="sm" className="transition-all">
              <Filter className="h-4 w-4 mr-2" />
              Elevation
            </Button>
          </div>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              {isConnected ? (
                <>
                  <Wifi className="w-4 h-4 text-green-500" />
                  <span className="text-green-600">Connected to localhost:4000</span>
                  {socket && (
                    <span className="text-xs text-gray-500 ml-2">ID: {socket.id?.slice(0, 8)}...</span>
                  )}
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-red-500" />
                  <span className="text-red-600">Disconnected</span>
                </>
              )}
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span>Drones ({markers.filter(m => m.type === "drone").length})</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Soldiers ({markers.filter(m => m.type === "soldier").length})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Map Area with Enhanced Forest Visuals */}
      <div className="flex-1 relative bg-gradient-to-br from-green-100 to-green-200">
        {/* Himachal Pradesh Static Mountain Map - Top Left */}
        <div className="absolute top-4 left-4 z-20 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-gray-200 p-3">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-gray-700 border-b border-gray-200 pb-1">
              HIMACHAL PRADESH - MOUNTAIN REGION
            </div>
            <div className="w-48 h-32 bg-gradient-to-br from-green-100 to-green-200 rounded border relative overflow-hidden">
              {/* Static Mountain Map Representation */}
              <div className="absolute inset-0" style={{
                backgroundImage: `
                  radial-gradient(circle at 20% 30%, rgba(139, 69, 19, 0.3) 0%, transparent 40%),
                  radial-gradient(circle at 70% 20%, rgba(101, 67, 33, 0.4) 0%, transparent 35%),
                  radial-gradient(circle at 50% 60%, rgba(34, 139, 34, 0.5) 0%, transparent 45%),
                  radial-gradient(circle at 80% 80%, rgba(46, 125, 50, 0.3) 0%, transparent 40%),
                  linear-gradient(45deg, #f0fdf4 25%, transparent 25%),
                  linear-gradient(-45deg, #dcfce7 25%, transparent 25%)
                `,
                backgroundSize: '60px 60px, 40px 40px, 80px 80px, 50px 50px, 15px 15px, 15px 15px'
              }}>
                {/* Mountain Peaks */}
                <div className="absolute top-2 left-8 w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-gray-600"></div>
                <div className="absolute top-1 left-16 w-0 h-0 border-l-5 border-r-5 border-b-10 border-l-transparent border-r-transparent border-b-gray-700"></div>
                <div className="absolute top-3 left-24 w-0 h-0 border-l-3 border-r-3 border-b-6 border-l-transparent border-r-transparent border-b-gray-500"></div>
                <div className="absolute top-2 right-8 w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-gray-600"></div>
                
                {/* Forest Areas */}
                <div className="absolute bottom-4 left-4 w-8 h-8 bg-green-600 rounded-full opacity-70"></div>
                <div className="absolute bottom-6 left-12 w-6 h-6 bg-green-700 rounded-full opacity-60"></div>
                <div className="absolute bottom-3 right-6 w-10 h-10 bg-green-500 rounded-full opacity-50"></div>
                <div className="absolute bottom-8 right-16 w-7 h-7 bg-green-600 rounded-full opacity-65"></div>
                
                {/* Current Operation Area Highlight */}
                <div className="absolute top-12 left-20 w-8 h-8 border-2 border-red-500 bg-red-100/50 rounded animate-pulse">
                  <div className="absolute inset-1 bg-red-500 rounded-full opacity-70"></div>
                </div>
                
                {/* Region Labels */}
                <div className="absolute top-1 left-1 text-xs font-bold text-gray-700 bg-white/80 px-1 rounded">
                  MANALI
                </div>
                <div className="absolute bottom-1 right-1 text-xs font-bold text-gray-700 bg-white/80 px-1 rounded">
                  KULLU
                </div>
              </div>
            </div>
            
            {/* Geometry Information */}
            <div className="space-y-1 text-xs text-gray-600">
              <div className="flex justify-between">
                <span className="font-medium">Area:</span>
                <span>55,673 km²</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Elevation:</span>
                <span>350m - 7,025m</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Current Zone:</span>
                <span className="text-red-600 font-medium">Manali (2,050m)</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Forest Cover:</span>
                <span className="text-green-600 font-medium">66.52%</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Districts:</span>
                <span>12</span>
              </div>
            </div>
          </div>
        </div>
        
        <div 
          className="absolute inset-0 m-4 rounded-lg overflow-hidden shadow-lg"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 30%, rgba(34, 197, 94, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(22, 163, 74, 0.2) 0%, transparent 50%),
              radial-gradient(circle at 60% 80%, rgba(21, 128, 61, 0.25) 0%, transparent 50%),
              radial-gradient(circle at 30% 70%, rgba(34, 197, 94, 0.15) 0%, transparent 50%),
              linear-gradient(45deg, #f0fdf4 25%, transparent 25%),
              linear-gradient(-45deg, #f0fdf4 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, #f0fdf4 75%),
              linear-gradient(-45deg, transparent 75%, #f0fdf4 75%)
            `,
            backgroundSize: '120px 120px, 80px 80px, 100px 100px, 90px 90px, 25px 25px, 25px 25px, 25px 25px, 25px 25px',
          }}
        >
          {/* Enhanced Grid Lines and Mountain Forest Background */}
          <div className="absolute inset-0 opacity-20">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={`v-${i}`} className="absolute border-green-300" style={{
                left: `${i * 12.5}%`,
                top: 0,
                bottom: 0,
                borderLeft: '1px solid',
              }} />
            ))}
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={`h-${i}`} className="absolute border-green-300" style={{
                top: `${i * 16.67}%`,
                left: 0,
                right: 0,
                borderTop: '1px solid',
              }} />
            ))}
          </div>

          {/* Mountain Forest Region Overlay */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-4 left-4 text-xs font-semibold text-green-800 bg-green-100/90 px-2 py-1 rounded">
              HIMACHAL PRADESH - MOUNTAIN FOREST REGION (MANALI)
            </div>
            <div className="absolute bottom-4 right-4 text-xs text-green-700 bg-green-50/90 px-2 py-1 rounded">
              Alt: 2,050m | Terrain: Forest & Mountain
            </div>
          </div>

          {/* Markers with Enhanced Animations */}
          {markers.map((marker) => {
            const pos = normalizePosition(marker.lat, marker.lng);
            return (
              <div
                key={marker.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 hover:scale-125 hover:z-20"
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                }}
                onClick={() => setSelectedMarker(marker)}
              >
                <div className={`w-8 h-8 rounded-full ${getMarkerColor(marker)} shadow-lg border-3 border-white flex items-center justify-center relative animate-pulse`}>
                  {marker.type === "drone" ? (
                    <Plane className="w-4 h-4 text-white" />
                  ) : (
                    <Users className="w-4 h-4 text-white" />
                  )}
                  {marker.status === "critical" && (
                    <AlertTriangle className="w-3 h-3 absolute -top-1 -right-1 text-red-500 bg-white rounded-full" />
                  )}
                  
                  {/* Radar-like pulse effect */}
                  <div className={`absolute inset-0 rounded-full ${getMarkerColor(marker)} animate-ping opacity-20`}></div>
                </div>
                
                {/* Marker Label */}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 text-xs font-medium text-slate-700 bg-white/90 px-2 py-1 rounded shadow-sm">
                  {marker.name}
                </div>

                {/* Info Popup */}
                {selectedMarker?.id === marker.id && (
                  <Card className="absolute top-12 left-0 p-4 min-w-56 z-30 shadow-xl border-2">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-foreground text-lg">{marker.name}</h4>
                        <Badge variant={marker.status === "critical" ? "destructive" : 
                                      marker.status === "warning" ? "default" : "secondary"}
                               className={marker.status === "warning" ? "bg-yellow-500 text-white" : ""}>
                          {marker.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div className="flex justify-between">
                          <span>ID:</span>
                          <span className="font-mono">{marker.id}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Type:</span>
                          <span className="capitalize">{marker.type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Last Update:</span>
                          <span>{marker.lastUpdate}</span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span className="text-xs font-mono">
                            {marker.lat.toFixed(4)}, {marker.lng.toFixed(4)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            );
          })}
        </div>

        {/* Click outside to close popup */}
        {selectedMarker && (
          <div 
            className="absolute inset-0 z-10"
            onClick={() => setSelectedMarker(null)}
          />
        )}
      </div>
    </div>
  );
}