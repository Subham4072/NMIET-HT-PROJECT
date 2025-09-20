import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Heart, 
  Thermometer, 
  Activity, 
  Users,
  AlertTriangle,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { useState, useEffect } from "react";
//========================
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
//==========================
interface SoldierVitals {
  id: string;
  name: string;
  heartRate: number;
  temperature: number;
  oxygenSaturation: number;
  status: "normal" | "warning" | "critical";
  lastUpdate: string;
}

// Mock soldier data
const initialSoldiers: SoldierVitals[] = [
  {
    id: "S001",
    name: "Unit Alpha-1",
    heartRate: 85,
    temperature: 98.6,
    oxygenSaturation: 98,
    status: "normal",
    lastUpdate: "2s ago",
  },
  {
    id: "S002",
    name: "Unit Bravo-2",
    heartRate: 125,
    temperature: 101.2,
    oxygenSaturation: 92,
    status: "critical",
    lastUpdate: "1s ago",
  },
  {
    id: "S003",
    name: "Unit Charlie-3",
    heartRate: 105,
    temperature: 99.8,
    oxygenSaturation: 95,
    status: "warning",
    lastUpdate: "3s ago",
  },
   {
    id: "S004",
    name: "Unit Delta-4",
    heartRate: 72,
    temperature: 98.2,
    oxygenSaturation: 99,
    status: "normal",
    lastUpdate: "5s ago",
  },
  {
    id: "S005",
    name: "Unit Echo-5",
    heartRate: 135,
    temperature: 102.5,
    oxygenSaturation: 90,
    status: "critical",
    lastUpdate: "8s ago",
  },
  {
    id: "S006",
    name: "Unit Foxtrot-6",
    heartRate: 95,
    temperature: 99.1,
    oxygenSaturation: 94,
    status: "warning",
    lastUpdate: "6s ago",
  },
  {
    id: "S007",
    name: "Unit Guardian-7",
    heartRate: 78,
    temperature: 98.4,
    oxygenSaturation: 97,
    status: "normal",
    lastUpdate: "7s ago",
  },
];

export default function SoldierHealth() {
  const [soldiers, setSoldiers] = useState<SoldierVitals[]>(initialSoldiers);
  const [selectedSoldier, setSelectedSoldier] = useState<SoldierVitals>(initialSoldiers[0]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSoldiers(prev => prev.map(soldier => ({
        ...soldier,
       heartRate: parseFloat(
    Math.max(60, Math.min(150, soldier.heartRate + (Math.random() - 0.5) * 2))
    .toFixed(2)
  ),
  temperature: parseFloat(
    Math.max(97, Math.min(103, soldier.temperature + (Math.random() - 0.5) * 0.2))
      .toFixed(1) // keep 1 decimal
  ),
  oxygenSaturation: parseFloat(
    Math.max(85, Math.min(100, soldier.oxygenSaturation + (Math.random() - 0.5) * 2))
    .toFixed(2)
  ),
        lastUpdate: "0s ago",
      })));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

//====================================================
// inside your SoldierHealth component:

const [chartData, setChartData] = useState<{time: string, heartRate: number, temperature: number, oxygen: number}[]>([]);

// Generate mock chart data continuously
useEffect(() => {
  const interval = setInterval(() => {
    setChartData(prev => {
      const now = new Date();
      const timeLabel = now.toLocaleTimeString("en-US", { hour12: false, minute: "2-digit", second: "2-digit" });

      const newPoint = {
        time: timeLabel,
        heartRate: Math.round(selectedSoldier.heartRate + (Math.random() - 0.5) * 5),
        temperature: parseFloat((selectedSoldier.temperature + (Math.random() - 0.5) * 0.2).toFixed(1)),
        oxygen: Math.round(selectedSoldier.oxygenSaturation + (Math.random() - 0.5) * 2),
      };

      const updated = [...prev, newPoint];
      // Keep only last 20 points for smooth scrolling effect
      return updated.slice(-20);
    });
  }, 1000); // update every 2s

  return () => clearInterval(interval);
}, [selectedSoldier]);
//==================================================

  const getVitalStatus = (vital: string, value: number) => {
    switch (vital) {
      case "heartRate":
        if (value < 70 || value > 120) return "critical";
        if (value < 75 || value > 110) return "warning";
        return "normal";
      case "temperature":
        if (value < 97.5 || value > 100.5) return "critical";
        if (value < 98 || value > 99.5) return "warning";
        return "normal";
      case "oxygenSaturation":
        if (value < 93) return "critical";
        if (value < 96) return "warning";
        return "normal";
      default:
        return "normal";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical": return "text-military-crimson";
      case "warning": return "text-military-warning";
      default: return "text-military-success";
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case "critical": return "bg-military-crimson";
      case "warning": return "bg-military-warning";
      default: return "bg-military-success";
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Soldier Health Monitoring</h1>
          <p className="text-muted-foreground">Real-time biometric tracking and alerts</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className="bg-military-success text-white">
            {soldiers.filter(s => s.status === "normal").length} Normal
          </Badge>
          <Badge className="bg-military-warning text-white">
            {soldiers.filter(s => s.status === "warning").length} Warning
          </Badge>
          <Badge className="bg-military-crimson text-white">
            {soldiers.filter(s => s.status === "critical").length} Critical
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Soldier List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2 text-military-olive" />
              Active Personnel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {soldiers.map((soldier) => (
              <div
                key={soldier.id}
                onClick={() => setSelectedSoldier(soldier)}
                className={`p-3 rounded-lg border cursor-pointer transition-military ${
                  selectedSoldier.id === soldier.id 
                    ? "border-military-olive bg-military-olive/10" 
                    : "border-border hover:border-military-olive/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-foreground">{soldier.name}</div>
                    <div className="text-sm text-muted-foreground">{soldier.id}</div>
                  </div>
                  <Badge 
                    variant={soldier.status === "critical" ? "destructive" : "default"}
                    className={`${getStatusBg(soldier.status)} text-white`}
                  >
                    {soldier.status}
                  </Badge>
                </div>
                <div className="mt-2 flex items-center space-x-4 text-xs text-muted-foreground">
                  <span>❤️ {soldier.heartRate} BPM</span>
                  <span>🌡️ {soldier.temperature.toFixed(1)}°F</span>
                  <span>🫁 {soldier.oxygenSaturation}%</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Detailed Vitals */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Activity className="h-5 w-5 mr-2 text-military-olive" />
                {selectedSoldier.name} - Vital Signs
              </div>
              <div className="text-sm text-muted-foreground">
                Last Update: {selectedSoldier.lastUpdate}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Vital Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Heart Rate */}
              <Card className="transition-military hover:shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <Heart className="h-5 w-5 mr-2 text-military-crimson" />
                      <span className="font-medium">Heart Rate</span>
                    </div>
                    <TrendingUp className="h-4 w-4 text-military-success" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">
                    {selectedSoldier.heartRate} BPM
                  </div>
                  <div className={`text-sm ${getStatusColor(getVitalStatus("heartRate", selectedSoldier.heartRate))}`}>
                    {getVitalStatus("heartRate", selectedSoldier.heartRate).toUpperCase()}
                  </div>
                  <Progress 
                    value={(selectedSoldier.heartRate / 150) * 100} 
                    className="mt-2 h-2"
                  />
                </CardContent>
              </Card>

              {/* Temperature */}
              <Card className="transition-military hover:shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <Thermometer className="h-5 w-5 mr-2 text-military-warning" />
                      <span className="font-medium">Temperature</span>
                    </div>
                    <TrendingDown className="h-4 w-4 text-military-success" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">
                    {selectedSoldier.temperature.toFixed(1)}°F
                  </div>
                  <div className={`text-sm ${getStatusColor(getVitalStatus("temperature", selectedSoldier.temperature))}`}>
                    {getVitalStatus("temperature", selectedSoldier.temperature).toUpperCase()}
                  </div>
                  <Progress 
                    value={((selectedSoldier.temperature - 95) / 10) * 100} 
                    className="mt-2 h-2"
                  />
                </CardContent>
              </Card>

              {/* Oxygen Saturation */}
              <Card className="transition-military hover:shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <Activity className="h-5 w-5 mr-2 text-military-soldier" />
                      <span className="font-medium">SpO2</span>
                    </div>
                    <TrendingUp className="h-4 w-4 text-military-success" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">
                    {selectedSoldier.oxygenSaturation}%
                  </div>
                  <div className={`text-sm ${getStatusColor(getVitalStatus("oxygenSaturation", selectedSoldier.oxygenSaturation))}`}>
                    {getVitalStatus("oxygenSaturation", selectedSoldier.oxygenSaturation).toUpperCase()}
                  </div>
                  <Progress 
                    value={selectedSoldier.oxygenSaturation} 
                    className="mt-2 h-2"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Health Chart Placeholder */}
            
           {/* Health Chart Live Monitoring */}
<Card>
  <CardHeader>
    <CardTitle>Vital Trends (Live Monitoring)</CardTitle>
  </CardHeader>
  <CardContent>
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <XAxis dataKey="time" tick={{ fontSize: 10 }} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="heartRate" stroke="#dc2626" strokeWidth={2} dot={false} name="Heart Rate (BPM)" />
          <Line type="monotone" dataKey="temperature" stroke="#facc15" strokeWidth={2} dot={false} name="Temp (°F)" />
          <Line type="monotone" dataKey="oxygen" stroke="#2563eb" strokeWidth={2} dot={false} name="SpO₂ (%)" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </CardContent>
</Card>


            {/* Medical Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2 text-military-warning" />
                  Active Medical Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {selectedSoldier.status !== "normal" && (
                    <div className="p-3 rounded-lg bg-military-crimson/10 border border-military-crimson/20">
                      <div className="flex items-center">
                        <AlertTriangle className="h-4 w-4 mr-2 text-military-crimson" />
                        <span className="font-medium text-military-crimson">
                          {selectedSoldier.status === "critical" ? "Critical Alert" : "Warning Alert"}
                        </span>
                      </div>
                      <p className="text-sm text-foreground mt-1">
                        {selectedSoldier.status === "critical" 
                          ? "Immediate medical attention required - multiple vitals out of range"
                          : "Vitals trending outside normal parameters - monitor closely"
                        }
                      </p>
                    </div>
                  )}
                  {selectedSoldier.status === "normal" && (
                    <div className="p-3 rounded-lg bg-military-success/10 border border-military-success/20">
                      <div className="flex items-center">
                        <Heart className="h-4 w-4 mr-2 text-military-success" />
                        <span className="font-medium text-military-success">All vitals normal</span>
                      </div>
                      <p className="text-sm text-foreground mt-1">
                        No medical alerts - all vitals within acceptable ranges
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}