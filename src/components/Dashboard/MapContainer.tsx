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

// Mountain Forest region coordinates (Himachal Pradesh, India - Manali area)
const mockMarkers: MapMarker[] = [
  { id: "D001", type: "drone", lat: 32.2396, lng: 77.1887, status: "active", name: "Forest-Scout-1", lastUpdate: "2s ago" },
  { id: "D002", type: "drone", lat: 32.2451, lng: 77.1923, status: "warning", name: "Ridge-Patrol-2", lastUpdate: "5s ago" },
  { id: "D003", type: "drone", lat: 32.2367, lng: 77.1954, status: "active", name: "Canopy-Eye-3", lastUpdate: "3s ago" },
  { id: "S001", type: "soldier", lat: 32.2411, lng: 77.1856, status: "active", name: "Mountain-Unit-Alpha", lastUpdate: "1s ago" },
  { id: "S002", type: "soldier", lat: 32.2378, lng: 77.1901, status: "critical", name: "Forest-Team-Bravo", lastUpdate: "8s ago" },
  { id: "S003", type: "soldier", lat: 32.2423, lng: 77.1934, status: "active", name: "Ridge-Squad-Charlie", lastUpdate: "4s ago" },
];

export function MapContainer() {
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [markers, setMarkers] = useState<MapMarker[]>(mockMarkers);
  const { data: locationData, isConnected } = useLocationData();
  const [mapType, setMapType] = useState<"roadmap" | "satellite" | "hybrid" | "terrain">("terrain");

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

  useEffect(() => {
    if (!locationData?.drones && !locationData?.soldiers) {
      const interval = setInterval(() => {
        setMarkers(prev => prev.map(marker => {
          const time = Date.now() / 1000;
          let newLat = marker.lat;
          let newLng = marker.lng;
          
          if (marker.type === "drone") {
            // Circular patrol pattern for drones
            const radius = 0.0015; // ~150m radius
            const speed = 0.5;
            const centerLat = marker.id === "D001" ? 32.2396 : marker.id === "D002" ? 32.2451 : 32.2367;
            const centerLng = marker.id === "D001" ? 77.1887 : marker.id === "D002" ? 77.1923 : 77.1954;
            
            newLat = centerLat + radius * Math.sin(time * speed + marker.id.charCodeAt(2));
            newLng = centerLng + radius * Math.cos(time * speed + marker.id.charCodeAt(2));
          } else {
            // Linear patrol pattern for soldiers
            const patrolRadius = 0.0008; // ~80m patrol radius
            const patrolSpeed = 0.3;
            const centerLat = marker.id === "S001" ? 32.2411 : marker.id === "S002" ? 32.2378 : 32.2423;
            const centerLng = marker.id === "S001" ? 77.1856 : marker.id === "S002" ? 77.1901 : 77.1934;
            
            const t = time * patrolSpeed + marker.id.charCodeAt(2);
            newLat = centerLat + patrolRadius * Math.sin(t) * Math.cos(t/2);
            newLng = centerLng + patrolRadius * Math.cos(t);
          }
          
          return {
            ...marker,
            lat: newLat,
            lng: newLng,
            lastUpdate: "Live",
          };
        }));
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [locationData]);

  return (
    <Card className="flex-1 flex flex-col h-full">
      <div className="p-4 bg-card border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button 
              variant={mapType === "satellite" ? "default" : "outline"} 
              size="sm" 
              onClick={() => setMapType("satellite")}
            >
              <Layers className="h-4 w-4 mr-2" />
              Satellite
            </Button>
            <Button 
              variant={mapType === "roadmap" ? "default" : "outline"} 
              size="sm" 
              onClick={() => setMapType("roadmap")}
            >
              <Shield className="h-4 w-4 mr-2" />
              Roadmap
            </Button>
            <Button 
              variant={mapType === "terrain" ? "default" : "outline"} 
              size="sm" 
              onClick={() => setMapType("terrain")}
            >
              <Filter className="h-4 w-4 mr-2" />
              Terrain
            </Button>
          </div>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              {isConnected ? (
                <Wifi className="w-4 h-4 text-green-500" />
              ) : (
                <WifiOff className="w-4 h-4 text-red-500" />
              )}
              <span>{isConnected ? "Connected" : "Disconnected"}</span>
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
        
        <div className="mt-3 p-2 bg-green-50 dark:bg-green-950/20 rounded border border-green-200 dark:border-green-800">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="font-medium text-green-800 dark:text-green-200">Mountain Forest Region</span>
            </div>
            <div className="text-green-700 dark:text-green-300 text-xs">
              Manali, Himachal Pradesh | Alt: 2,050m | Coordinates: 32.24°N, 77.19°E
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 relative">
        <div className="w-full h-full relative bg-gradient-to-br from-green-50 to-blue-50 overflow-hidden">
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `
                radial-gradient(ellipse at 20% 20%, rgba(139, 69, 19, 0.4) 0%, transparent 60%),
                radial-gradient(ellipse at 80% 30%, rgba(101, 67, 33, 0.5) 0%, transparent 55%),
                radial-gradient(ellipse at 60% 70%, rgba(139, 69, 19, 0.3) 0%, transparent 50%),
                radial-gradient(ellipse at 30% 80%, rgba(88, 57, 29, 0.4) 0%, transparent 45%),
                radial-gradient(circle at 40% 40%, rgba(34, 139, 34, 0.6) 0%, rgba(34, 139, 34, 0.3) 30%, transparent 60%),
                radial-gradient(circle at 70% 60%, rgba(46, 125, 50, 0.5) 0%, rgba(46, 125, 50, 0.2) 35%, transparent 65%),
                radial-gradient(circle at 20% 70%, rgba(22, 163, 74, 0.4) 0%, rgba(22, 163, 74, 0.1) 40%, transparent 70%),
                linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(21, 128, 61, 0.2) 50%, rgba(22, 163, 74, 0.1) 100%)
              `,
              backgroundSize: '300px 300px, 250px 250px, 280px 280px, 200px 200px, 400px 400px, 350px 350px, 300px 300px, 100% 100%'
            }}
          >
            {/* Mountain ridges */}
            <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 800 600">
              <path d="M0,400 Q200,200 400,300 T800,250" stroke="#8B4513" strokeWidth="3" fill="none" />
              <path d="M0,450 Q150,350 300,400 T800,350" stroke="#A0522D" strokeWidth="2" fill="none" />
              <path d="M0,500 Q250,450 500,480 T800,420" stroke="#CD853F" strokeWidth="2" fill="none" />
            </svg>
            
            {/* Forest patches */}
            <div className="absolute bottom-20 left-20 w-32 h-32 bg-green-500/30 rounded-full blur-lg"></div>
            <div className="absolute bottom-10 right-32 w-40 h-40 bg-green-600/25 rounded-full blur-xl"></div>
            <div className="absolute top-40 left-1/3 w-28 h-28 bg-green-700/20 rounded-full blur-lg"></div>
            <div className="absolute top-60 right-20 w-36 h-36 bg-green-500/35 rounded-full blur-xl"></div>
          </div>
          
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-10">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={`v-${i}`} className="absolute border-gray-400" style={{
                left: `${i * 8.33}%`,
                top: 0,
                bottom: 0,
                borderLeft: '1px solid',
              }} />
            ))}
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={`h-${i}`} className="absolute border-gray-400" style={{
                top: `${i * 12.5}%`,
                left: 0,
                right: 0,
                borderTop: '1px solid',
              }} />
            ))}
          </div>
          
          {/* Region labels */}
          <div className="absolute top-8 left-1/4 text-lg font-bold text-gray-700 bg-white/80 px-3 py-1 rounded shadow">
            HIMACHAL PRADESH
          </div>
          <div className="absolute top-20 left-1/2 text-sm font-semibold text-green-800 bg-green-100/90 px-2 py-1 rounded">
            MANALI REGION
          </div>
          <div className="absolute bottom-32 right-1/4 text-sm font-semibold text-blue-800 bg-blue-100/90 px-2 py-1 rounded">
            KULLU VALLEY
          </div>
          
          {/* Elevation markers */}
          <div className="absolute top-1/4 right-8 text-xs text-gray-600 bg-white/70 px-2 py-1 rounded">
            7,025m
          </div>
          <div className="absolute top-1/2 left-8 text-xs text-gray-600 bg-white/70 px-2 py-1 rounded">
            4,200m
          </div>
          <div className="absolute bottom-1/4 text-xs text-gray-600 bg-white/70 px-2 py-1 rounded" style={{ left: '45%' }}>
            2,050m
          </div>
          
          {/* Markers */}
          {markers.map((marker) => {
            const normalizePosition = (lat: number, lng: number) => {
              const latRange = [32.23, 32.25]; // Manali region range
              const lngRange = [77.18, 77.20];
              
              const x = ((lng - lngRange[0]) / (lngRange[1] - lngRange[0])) * 80 + 10;
              const y = ((latRange[1] - lat) / (latRange[1] - latRange[0])) * 80 + 10;
              
              return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
            };
            
            const pos = normalizePosition(marker.lat, marker.lng);
            const getMarkerBgColor = (marker: MapMarker) => {
              if (marker.status === "critical") return "bg-red-500";
              if (marker.status === "warning") return "bg-yellow-500";
              return marker.type === "drone" ? "bg-blue-500" : "bg-green-500";
            };
            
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
                <div className={`w-12 h-12 rounded-full ${getMarkerBgColor(marker)} shadow-lg border-2 border-white flex items-center justify-center relative animate-pulse`}>
                  {marker.type === "drone" ? (
                    <Plane className="w-6 h-6 text-white" />
                  ) : (
                    <Users className="w-6 h-6 text-white" />
                  )}
                  {marker.status === "critical" && (
                    <AlertTriangle className="w-3 h-3 absolute -top-1 -right-1 text-red-500 bg-white rounded-full" />
                  )}
                  
                  <div className={`absolute inset-0 rounded-full ${getMarkerBgColor(marker)} animate-ping opacity-20`}></div>
                </div>
                
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 text-xs font-medium text-gray-700 bg-white/90 px-2 py-1 rounded shadow-sm">
                  {marker.name}
                </div>

                {selectedMarker?.id === marker.id && (
                  <div className="absolute top-12 left-0 p-4 min-w-56 z-30 bg-white rounded-lg shadow-xl border-2">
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
                  </div>
                )}
              </div>
            );
          })}
          
          {selectedMarker && (
            <div 
              className="absolute inset-0 z-10"
              onClick={() => setSelectedMarker(null)}
            />
          )}
        </div>
      </div>
    </Card>
  );
}