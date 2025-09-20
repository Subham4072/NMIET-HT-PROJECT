import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  Plane, 
  Battery, 
  Gauge, 
  Signal, 
  Camera,
  MapPin,
  Mountain,
  RotateCcw,
  Navigation,
  Target,
  BarChart3,
  LineChart,
  TrendingUp,
  Settings,
  Activity
} from "lucide-react";
import { useState, useEffect } from "react";

interface DroneData {
  id: string;
  name: string;
  status: "active" | "warning" | "critical";
  altitude: number;
  speed: number;
  battery: number;
  signal: number;
  location: [number, number];
  temperature: number;
}

type FlightPattern = 'circular' | 'figure8' | 'patrol' | 'random';
type ChartType = 'bar' | 'line' | 'area';
type MeasurementUnit = 'metric' | 'imperial';
type TimeRange = '6' | '12' | '24';

interface FlightPatternConfig {
  name: string;
  icon: any;
  description: string;
}

// Mock drone data with Delhi region coordinates
const initialDroneData: DroneData = {
  id: "D001",
  name: "Falcon-1",
  status: "active",
  altitude: 1250,
  speed: 45,
  battery: 78,
  signal: 95,
  location: [28.7041, 77.1025], // New Delhi coordinates
  temperature: 25,
};

export default function DroneTelemetry() {
  const [droneData, setDroneData] = useState<DroneData>(initialDroneData);
  const [speedHistory, setSpeedHistory] = useState<number[]>([45, 42, 48, 45, 47, 45]);
  const [altitudeHistory, setAltitudeHistory] = useState<number[]>([1250, 1245, 1255, 1250, 1252, 1250]);
  const [flightPath, setFlightPath] = useState<[number, number][]>([[28.7041, 77.1025]]);
  const [flightPattern, setFlightPattern] = useState<FlightPattern>('circular');
  const [speedChartType, setSpeedChartType] = useState<ChartType>('bar');
  const [altitudeChartType, setAltitudeChartType] = useState<ChartType>('bar');
  const [measurementUnit, setMeasurementUnit] = useState<MeasurementUnit>('imperial');
  const [timeRange, setTimeRange] = useState<TimeRange>('6');
  const [showGridLines, setShowGridLines] = useState(true);
  const [patrolPoints] = useState<[number, number][]>([
    [28.7041, 77.1025], // Center
    [28.7091, 77.1075], // NE
    [28.6991, 77.1075], // SE  
    [28.6991, 77.0975], // SW
    [28.7091, 77.0975], // NW
  ]);
  const [currentPatrolIndex, setCurrentPatrolIndex] = useState(0);
  
  const flightPatterns: Record<FlightPattern, FlightPatternConfig> = {
    circular: { name: 'Circular', icon: RotateCcw, description: 'Circular patrol pattern' },
    figure8: { name: 'Figure-8', icon: Target, description: 'Figure-8 surveillance pattern' },
    patrol: { name: 'Patrol', icon: Navigation, description: 'Point-to-point patrol' },
    random: { name: 'Random', icon: Plane, description: 'Random movement pattern' }
  };

  // Simulate real-time updates with moving location
  useEffect(() => {
    const interval = setInterval(() => {
      setDroneData(prev => {
        const time = Date.now() / 8000; // Movement speed
        const radius = 0.008; // Movement radius in degrees
        const centerLat = 28.7041;
        const centerLng = 77.1025;
        
        let newLat: number, newLng: number;
        
        switch (flightPattern) {
          case 'circular':
            newLat = centerLat + radius * Math.sin(time);
            newLng = centerLng + radius * Math.cos(time);
            break;
            
          case 'figure8':
            newLat = centerLat + radius * Math.sin(time);
            newLng = centerLng + radius * Math.sin(2 * time) * 0.7;
            break;
            
          case 'patrol':
            const currentPoint = patrolPoints[currentPatrolIndex];
            const nextPoint = patrolPoints[(currentPatrolIndex + 1) % patrolPoints.length];
            const progress = (time % 1);
            
            newLat = currentPoint[0] + (nextPoint[0] - currentPoint[0]) * progress;
            newLng = currentPoint[1] + (nextPoint[1] - currentPoint[1]) * progress;
            
            if (progress > 0.95) {
              setCurrentPatrolIndex((prev) => (prev + 1) % patrolPoints.length);
            }
            break;
            
          case 'random':
          default:
            newLat = centerLat + radius * (Math.random() - 0.5) * 2;
            newLng = centerLng + radius * (Math.random() - 0.5) * 2;
            break;
        }
        
        const updatedData = {
          ...prev,
          altitude: prev.altitude + (Math.random() - 0.5) * 10,
          speed: Math.max(15, Math.min(65, prev.speed + (Math.random() - 0.5) * 3)),
          battery: Math.max(0, prev.battery - Math.random() * 0.05),
          signal: Math.max(70, Math.min(100, prev.signal + (Math.random() - 0.5) * 3)),
          temperature: prev.temperature + (Math.random() - 0.5) * 1,
          location: [newLat, newLng] as [number, number],
        };
        
        // Update flight path (keep last 30 positions)
        setFlightPath(prevPath => {
          const newPath = [...prevPath, [newLat, newLng] as [number, number]];
          return newPath.slice(-30);
        });
        
        return updatedData;
      });

      // Update history arrays (keep data points based on selected time range)
      const maxPoints = parseInt(timeRange);
      setSpeedHistory(prev => [...prev.slice(-(maxPoints-1)), parseFloat(droneData.speed.toFixed(2))]);
      setAltitudeHistory(prev => [...prev.slice(-(maxPoints-1)), parseFloat(droneData.altitude.toFixed(2))]);
    }, 800); // Update every 800ms for smooth movement

    return () => clearInterval(interval);
  }, [droneData.speed, droneData.altitude, flightPattern, currentPatrolIndex, patrolPoints]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical": return "bg-military-crimson";
      case "warning": return "bg-military-warning";
      default: return "bg-military-success";
    }
  };

  const getBatteryColor = (level: number) => {
    if (level > 50) return "bg-military-success";
    if (level > 25) return "bg-military-warning";
    return "bg-military-crimson";
  };

  const getSignalBars = (strength: number) => {
    const bars = Math.ceil(strength / 20);
    return Array.from({ length: 5 }, (_, i) => (
      <div 
        key={i}
        className={`w-2 h-${i + 2} rounded-sm ${i < bars ? 'bg-military-success' : 'bg-muted'}`}
      />
    ));
  };

  // Unit conversion helpers
  const convertSpeed = (speed: number) => {
    if (measurementUnit === 'metric') {
      return {
        value: (speed * 1.60934).toFixed(2),
        unit: 'km/h'
      };
    }
    return {
      value: speed.toFixed(2),
      unit: 'mph'
    };
  };

  const convertAltitude = (altitude: number) => {
    if (measurementUnit === 'metric') {
      return {
        value: (altitude * 0.3048).toFixed(2),
        unit: 'm'
      };
    }
    return {
      value: altitude.toFixed(2),
      unit: 'ft'
    };
  };

  // Chart rendering helper
  const renderChart = (data: number[], type: ChartType, color: string, maxValue: number, minValue: number = 0) => {
    const range = maxValue - minValue;
    
    if (type === 'line' || type === 'area') {
      const points = data.map((value, index) => {
        const x = (index / (data.length - 1)) * 100;
        const y = 100 - (((value - minValue) / range) * 100);
        return `${x},${y}`;
      }).join(' ');
      
      return (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {type === 'area' && (
            <polygon
              points={`0,100 ${points} 100,100`}
              fill={color}
              fillOpacity="0.3"
              className="transition-all duration-500"
            />
          )}
          <polyline
            points={points}
            fill="none"
            stroke={color}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            className="transition-all duration-500"
          />
          {/* Data points */}
          {data.map((value, index) => {
            const x = (index / (data.length - 1)) * 100;
            const y = 100 - (((value - minValue) / range) * 100);
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="2"
                fill={color}
                vectorEffect="non-scaling-stroke"
                className="hover:r-3 transition-all duration-200"
              />
            );
          })}
        </svg>
      );
    }
    
    // Default bar chart
    return (
      <div className="h-full flex items-end space-x-1 relative">
        {data.map((value, index) => (
          <div key={index} className="flex-1 relative group">
            <div 
              className={`${color} rounded-t-sm transition-all duration-500 hover:opacity-80 cursor-pointer relative overflow-hidden`}
              style={{ height: `${((value - minValue) / range) * 100}%` }}
            >
              {/* Animated gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              {/* Value indicator */}
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="bg-black text-white text-xs rounded px-1 py-1 whitespace-nowrap">
                  {value.toFixed(2)}
                </div>
              </div>
            </div>
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
              <div className="bg-black text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                {value.toFixed(2)} {measurementUnit === 'metric' ? (data === speedHistory ? 'km/h' : 'm') : (data === speedHistory ? 'mph' : 'ft')}
                <div className="text-gray-300">Point {index + 1}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Drone Telemetry</h1>
          <p className="text-muted-foreground">Real-time monitoring and control</p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge className={`${getStatusColor(droneData.status)} text-white`}>
            {droneData.status.toUpperCase()}
          </Badge>
          <div className="text-sm text-muted-foreground">
            Last Update: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Drone Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Plane className="h-5 w-5 mr-2 text-military-olive" />
            {droneData.name} ({droneData.id})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Altitude */}
            <div className="space-y-2">
              <div className="flex items-center text-sm font-medium">
                <Mountain className="h-4 w-4 mr-2 text-military-olive" />
                Altitude
              </div>
              <div className="text-2xl font-bold text-foreground">
                {Math.round(droneData.altitude)} ft
              </div>
              <div className="text-xs text-muted-foreground">
                Max: 2,000 ft
              </div>
            </div>

            {/* Speed */}
            <div className="space-y-2">
              <div className="flex items-center text-sm font-medium">
                <Gauge className="h-4 w-4 mr-2 text-military-olive" />
                Speed
              </div>
              <div className="text-2xl font-bold text-foreground">
                {Math.round(droneData.speed)} mph
              </div>
              <div className="text-xs text-muted-foreground">
                Max: 65 mph
              </div>
            </div>

            {/* Battery */}
            <div className="space-y-2">
              <div className="flex items-center text-sm font-medium">
                <Battery className="h-4 w-4 mr-2 text-military-olive" />
                Battery
              </div>
              <div className="text-2xl font-bold text-foreground">
                {Math.round(droneData.battery)}%
              </div>
              <Progress 
                value={droneData.battery} 
                className="h-2"
                // @ts-ignore
                style={{ '--progress-background': getBatteryColor(droneData.battery) }}
              />
            </div>

            {/* Signal Strength */}
            <div className="space-y-2">
              <div className="flex items-center text-sm font-medium">
                <Signal className="h-4 w-4 mr-2 text-military-olive" />
                Signal
              </div>
              <div className="text-2xl font-bold text-foreground">
                {Math.round(droneData.signal)}%
              </div>
              <div className="flex items-end space-x-0.5 h-6">
                {getSignalBars(droneData.signal)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Camera Feed */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Camera className="h-5 w-5 mr-2 text-military-olive" />
              Live Camera Feed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-video bg-gradient-to-br from-military-slate to-military-slate/70 rounded-lg flex items-center justify-center">
              <div className="text-center text-white/80">
                <Camera className="h-12 w-12 mx-auto mb-2" />
                <p className="text-sm">Camera Feed Placeholder</p>
                <p className="text-xs opacity-70">1920x1080 @ 30fps</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Mini Map with Moving Drone */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <MapPin className="h-5 w-5 mr-2 text-military-olive" />
                Location
              </div>
              <Badge variant="outline" className="text-xs animate-pulse">
                ● LIVE TRACKING
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Flight Pattern Controls */}
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Flight Pattern</div>
              <div className="grid grid-cols-2 gap-2">
                {(Object.entries(flightPatterns) as [FlightPattern, FlightPatternConfig][]).map(([pattern, config]) => {
                  const IconComponent = config.icon;
                  return (
                    <Button
                      key={pattern}
                      variant={flightPattern === pattern ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setFlightPattern(pattern);
                        if (pattern === 'patrol') {
                          setCurrentPatrolIndex(0);
                        }
                        // Clear flight path when changing pattern
                        setFlightPath([droneData.location]);
                      }}
                      className="text-xs h-8"
                    >
                      <IconComponent className="w-3 h-3 mr-1" />
                      {config.name}
                    </Button>
                  );
                })}
              </div>
              <div className="text-xs text-muted-foreground">
                {flightPatterns[flightPattern].description}
              </div>
            </div>
            
            <div className="aspect-square bg-gradient-to-br from-blue-50 to-green-50 rounded-lg relative border overflow-hidden">
              {/* Grid background */}
              <div className="absolute inset-0 opacity-20">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={`grid-v-${i}`} 
                       className="absolute border-gray-300" 
                       style={{
                         left: `${i * 20}%`,
                         top: 0,
                         bottom: 0,
                         borderLeft: '1px solid'
                       }} />
                ))}
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={`grid-h-${i}`} 
                       className="absolute border-gray-300" 
                       style={{
                         top: `${i * 20}%`,
                         left: 0,
                         right: 0,
                         borderTop: '1px solid'
                       }} />
                ))}
              </div>
              
              {/* Patrol points (if patrol mode) */}
              {flightPattern === 'patrol' && patrolPoints.map((point, index) => {
                const x = ((point[1] - 77.0925) / 0.02) * 100;
                const y = ((28.7141 - point[0]) / 0.02) * 100;
                return (
                  <div
                    key={index}
                    className={`absolute w-2 h-2 rounded-full transform -translate-x-1/2 -translate-y-1/2 ${
                      index === currentPatrolIndex ? 'bg-red-500 animate-ping' : 'bg-gray-400'
                    }`}
                    style={{
                      left: `${Math.max(0, Math.min(100, x))}%`,
                      top: `${Math.max(0, Math.min(100, y))}%`,
                    }}
                  />
                );
              })}
              
              {/* Flight path trail */}
              <svg className="absolute inset-0 w-full h-full">
                {flightPath.length > 1 && (
                  <path
                    d={`M ${flightPath.map((pos, index) => {
                      const x = ((pos[1] - 77.0925) / 0.02) * 100;
                      const y = ((28.7141 - pos[0]) / 0.02) * 100;
                      return `${Math.max(0, Math.min(100, x))} ${Math.max(0, Math.min(100, y))}`;
                    }).join(' L ')}`}
                    stroke="#3b82f6"
                    strokeWidth="1.5"
                    fill="none"
                    strokeOpacity="0.7"
                    strokeDasharray="3 3"
                  />
                )}
              </svg>
              
              {/* Current drone position */}
              <div 
                className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-in-out"
                style={{
                  left: `${Math.max(5, Math.min(95, ((droneData.location[1] - 77.0925) / 0.02) * 100))}%`,
                  top: `${Math.max(5, Math.min(95, ((28.7141 - droneData.location[0]) / 0.02) * 100))}%`,
                }}
              >
                <div className="relative">
                  {/* Drone icon with rotation based on movement */}
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                    <Plane className="w-3 h-3 text-white transform transition-transform duration-500" 
                           style={{
                             transform: `rotate(${flightPattern === 'circular' ? Date.now() / 50 % 360 : 45}deg)`
                           }} />
                  </div>
                  
                  {/* Radar circles */}
                  <div className="absolute inset-0 w-6 h-6 bg-blue-400 rounded-full animate-ping opacity-30"></div>
                  <div className="absolute -inset-1 w-8 h-8 bg-blue-300 rounded-full animate-ping opacity-20" style={{ animationDelay: '0.5s' }}></div>
                  
                  {/* Status indicator */}
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    {droneData.name} - {flightPatterns[flightPattern].name}
                  </div>
                </div>
              </div>
              
              {/* Speed and heading indicators */}
              <div className="absolute top-2 left-2 bg-white/95 rounded p-2 text-xs space-y-1 shadow-sm">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Speed: {droneData.speed.toFixed(2)} {convertSpeed(droneData.speed).unit}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <span>Alt: {droneData.altitude.toFixed(2)} {convertAltitude(droneData.altitude).unit}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span>Trail: {flightPath.length} pts</span>
                </div>
              </div>
              
              {/* Coordinates display */}
              <div className="absolute bottom-2 left-2 right-2 bg-black/90 text-white text-xs p-2 rounded text-center font-mono">
                <div className="grid grid-cols-2 gap-2 text-left">
                  <div>
                    <div className="text-gray-400">Latitude:</div>
                    <div className="text-green-400">{droneData.location[0].toFixed(6)}</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Longitude:</div>
                    <div className="text-green-400">{droneData.location[1].toFixed(6)}</div>
                  </div>
                </div>
                <div className="text-green-400 mt-1 text-center">
                  ● LIVE TRACKING - {flightPatterns[flightPattern].name.toUpperCase()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Telemetry Graphs */}
      <div className="space-y-6">
        {/* Chart Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2 text-military-olive" />
              Chart Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Measurement Unit Toggle */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Units</label>
                <div className="flex space-x-1">
                  <Button
                    variant={measurementUnit === 'imperial' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setMeasurementUnit('imperial')}
                    className="flex-1 text-xs"
                  >
                    Imperial
                  </Button>
                  <Button
                    variant={measurementUnit === 'metric' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setMeasurementUnit('metric')}
                    className="flex-1 text-xs"
                  >
                    Metric
                  </Button>
                </div>
              </div>
              
              {/* Time Range */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Time Range</label>
                <div className="flex space-x-1">
                  {[6, 12, 24].map((range) => (
                    <Button
                      key={range}
                      variant={timeRange === range.toString() ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTimeRange(range.toString() as TimeRange)}
                      className="flex-1 text-xs"
                    >
                      {range}pts
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Speed Chart Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Speed Chart</label>
                <div className="flex space-x-1">
                  {[{ type: 'bar', icon: BarChart3 }, { type: 'line', icon: LineChart }, { type: 'area', icon: TrendingUp }].map(({ type, icon: Icon }) => (
                    <Button
                      key={type}
                      variant={speedChartType === type ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSpeedChartType(type as ChartType)}
                      className="flex-1 text-xs"
                    >
                      <Icon className="w-3 h-3" />
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Altitude Chart Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Altitude Chart</label>
                <div className="flex space-x-1">
                  {[{ type: 'bar', icon: BarChart3 }, { type: 'line', icon: LineChart }, { type: 'area', icon: TrendingUp }].map(({ type, icon: Icon }) => (
                    <Button
                      key={type}
                      variant={altitudeChartType === type ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setAltitudeChartType(type as ChartType)}
                      className="flex-1 text-xs"
                    >
                      <Icon className="w-3 h-3" />
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Additional Controls */}
            <div className="mt-4 flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="gridLines"
                  checked={showGridLines}
                  onChange={(e) => setShowGridLines(e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="gridLines" className="text-sm text-muted-foreground">Show Grid Lines</label>
              </div>
              <Badge variant="outline" className="text-xs">
                <Activity className="w-3 h-3 mr-1" />
                Live Data
              </Badge>
            </div>
          </CardContent>
        </Card>
        
        {/* Enhanced Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Gauge className="h-5 w-5 mr-2 text-military-olive" />
                  <span>Speed Over Time</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Current: {convertSpeed(droneData.speed).value} {convertSpeed(droneData.speed).unit}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Speed Statistics */}
                <div className="grid grid-cols-4 gap-3 text-center text-sm">
                  <div className="bg-muted/50 rounded p-2">
                    <div className="text-muted-foreground text-xs">Current</div>
                    <div className="font-bold text-purple-600">
                      {convertSpeed(droneData.speed).value}
                    </div>
                    <div className="text-xs text-muted-foreground">{convertSpeed(droneData.speed).unit}</div>
                  </div>
                  <div className="bg-muted/50 rounded p-2">
                    <div className="text-muted-foreground text-xs">Min</div>
                    <div className="font-bold text-blue-600">
                      {measurementUnit === 'metric' 
                        ? (Math.min(...speedHistory) * 1.60934).toFixed(2)
                        : Math.min(...speedHistory).toFixed(2)
                      }
                    </div>
                    <div className="text-xs text-muted-foreground">{convertSpeed(0).unit}</div>
                  </div>
                  <div className="bg-muted/50 rounded p-2">
                    <div className="text-muted-foreground text-xs">Avg</div>
                    <div className="font-bold text-green-600">
                      {measurementUnit === 'metric'
                        ? ((speedHistory.reduce((a, b) => a + b, 0) / speedHistory.length) * 1.60934).toFixed(2)
                        : (speedHistory.reduce((a, b) => a + b, 0) / speedHistory.length).toFixed(2)
                      }
                    </div>
                    <div className="text-xs text-muted-foreground">{convertSpeed(0).unit}</div>
                  </div>
                  <div className="bg-muted/50 rounded p-2">
                    <div className="text-muted-foreground text-xs">Max</div>
                    <div className="font-bold text-red-600">
                      {measurementUnit === 'metric'
                        ? (Math.max(...speedHistory) * 1.60934).toFixed(2)
                        : Math.max(...speedHistory).toFixed(2)
                      }
                    </div>
                    <div className="text-xs text-muted-foreground">{convertSpeed(0).unit}</div>
                  </div>
                </div>
                
                {/* Speed Chart */}
                <div className="h-64 bg-gradient-to-t from-military-sand/20 to-transparent rounded-lg p-4 relative border">
                  {/* Grid lines */}
                  {showGridLines && (
                    <div className="absolute inset-4 opacity-20">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={`grid-h-${i}`} className="absolute border-gray-300" style={{
                          top: `${i * 25}%`,
                          left: 0,
                          right: 0,
                          borderTop: '1px solid'
                        }} />
                      ))}
                      {Array.from({ length: speedHistory.length }).map((_, i) => (
                        <div key={`grid-v-${i}`} className="absolute border-gray-300" style={{
                          left: `${(i / (speedHistory.length - 1)) * 100}%`,
                          top: 0,
                          bottom: 0,
                          borderLeft: '1px solid'
                        }} />
                      ))}
                    </div>
                  )}
                  
                  {/* Y-axis labels */}
                  <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-muted-foreground py-4">
                    {measurementUnit === 'metric' ? (
                      <>
                        <span>100</span>
                        <span>75</span>
                        <span>50</span>
                        <span>25</span>
                        <span>0</span>
                      </>
                    ) : (
                      <>
                        <span>60</span>
                        <span>45</span>
                        <span>30</span>
                        <span>15</span>
                        <span>0</span>
                      </>
                    )}
                  </div>
                  
                  {/* Chart */}
                  <div className="ml-8 h-full">
                    {renderChart(
                      measurementUnit === 'metric' 
                        ? speedHistory.map(s => s * 1.60934)
                        : speedHistory,
                      speedChartType,
                      'bg-military-olive',
                      measurementUnit === 'metric' ? 100 : 60
                    )}
                  </div>
                  
                  {/* X-axis labels */}
                  <div className="flex justify-between text-xs text-muted-foreground mt-2 ml-8">
                    {speedHistory.map((_, index) => (
                      <span key={index}>T-{speedHistory.length - index}</span>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Mountain className="h-5 w-5 mr-2 text-military-olive" />
                  <span>Altitude Over Time</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Current: {convertAltitude(droneData.altitude).value} {convertAltitude(droneData.altitude).unit}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Altitude Statistics */}
                <div className="grid grid-cols-4 gap-3 text-center text-sm">
                  <div className="bg-muted/50 rounded p-2">
                    <div className="text-muted-foreground text-xs">Current</div>
                    <div className="font-bold text-purple-600">
                      {convertAltitude(droneData.altitude).value}
                    </div>
                    <div className="text-xs text-muted-foreground">{convertAltitude(droneData.altitude).unit}</div>
                  </div>
                  <div className="bg-muted/50 rounded p-2">
                    <div className="text-muted-foreground text-xs">Min</div>
                    <div className="font-bold text-blue-600">
                      {measurementUnit === 'metric'
                        ? (Math.min(...altitudeHistory) * 0.3048).toFixed(2)
                        : Math.min(...altitudeHistory).toFixed(2)
                      }
                    </div>
                    <div className="text-xs text-muted-foreground">{convertAltitude(0).unit}</div>
                  </div>
                  <div className="bg-muted/50 rounded p-2">
                    <div className="text-muted-foreground text-xs">Avg</div>
                    <div className="font-bold text-green-600">
                      {measurementUnit === 'metric'
                        ? ((altitudeHistory.reduce((a, b) => a + b, 0) / altitudeHistory.length) * 0.3048).toFixed(2)
                        : (altitudeHistory.reduce((a, b) => a + b, 0) / altitudeHistory.length).toFixed(2)
                      }
                    </div>
                    <div className="text-xs text-muted-foreground">{convertAltitude(0).unit}</div>
                  </div>
                  <div className="bg-muted/50 rounded p-2">
                    <div className="text-muted-foreground text-xs">Max</div>
                    <div className="font-bold text-red-600">
                      {measurementUnit === 'metric'
                        ? (Math.max(...altitudeHistory) * 0.3048).toFixed(2)
                        : Math.max(...altitudeHistory).toFixed(2)
                      }
                    </div>
                    <div className="text-xs text-muted-foreground">{convertAltitude(0).unit}</div>
                  </div>
                </div>
                
                {/* Altitude Chart */}
                <div className="h-64 bg-gradient-to-t from-military-sand/20 to-transparent rounded-lg p-4 relative border">
                  {/* Grid lines */}
                  {showGridLines && (
                    <div className="absolute inset-4 opacity-20">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={`grid-h-${i}`} className="absolute border-gray-300" style={{
                          top: `${i * 25}%`,
                          left: 0,
                          right: 0,
                          borderTop: '1px solid'
                        }} />
                      ))}
                      {Array.from({ length: altitudeHistory.length }).map((_, i) => (
                        <div key={`grid-v-${i}`} className="absolute border-gray-300" style={{
                          left: `${(i / (altitudeHistory.length - 1)) * 100}%`,
                          top: 0,
                          bottom: 0,
                          borderLeft: '1px solid'
                        }} />
                      ))}
                    </div>
                  )}
                  
                  {/* Y-axis labels */}
                  <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-muted-foreground py-4">
                    {measurementUnit === 'metric' ? (
                      <>
                        <span>400</span>
                        <span>390</span>
                        <span>380</span>
                        <span>370</span>
                        <span>360</span>
                      </>
                    ) : (
                      <>
                        <span>1300</span>
                        <span>1275</span>
                        <span>1250</span>
                        <span>1225</span>
                        <span>1200</span>
                      </>
                    )}
                  </div>
                  
                  {/* Chart */}
                  <div className="ml-12 h-full">
                    {renderChart(
                      measurementUnit === 'metric'
                        ? altitudeHistory.map(a => a * 0.3048)
                        : altitudeHistory,
                      altitudeChartType,
                      'bg-military-soldier',
                      measurementUnit === 'metric' ? 400 : 1300,
                      measurementUnit === 'metric' ? 360 : 1200
                    )}
                  </div>
                  
                  {/* X-axis labels */}
                  <div className="flex justify-between text-xs text-muted-foreground mt-2 ml-12">
                    {altitudeHistory.map((_, index) => (
                      <span key={index}>T-{altitudeHistory.length - index}</span>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}