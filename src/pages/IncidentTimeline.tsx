import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward,
  Download,
  Filter,
  Calendar,
  Clock,
  MapPin,
  AlertTriangle,
  Camera,
  FileText
} from "lucide-react";
import { useState, useEffect } from "react";

interface TimelineEvent {
  id: string;
  timestamp: string;
  type: "movement" | "alert" | "communication" | "incident";
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  entityId: string;
  entityType: "drone" | "soldier";
  location: [number, number];
  metadata?: Record<string, any>;
}

// Mock timeline data
const mockEvents: TimelineEvent[] = [
  {
    id: "E001",
    timestamp: "2024-01-15T14:30:00Z",
    type: "alert",
    title: "Low Battery Warning",
    description: "Drone Eagle-2 reported battery level below 25%",
    severity: "medium",
    entityId: "D002",
    entityType: "drone",
    location: [40.7589, -73.9851],
  },
  {
    id: "E002",
    timestamp: "2024-01-15T14:28:15Z",
    type: "movement",
    title: "Checkpoint Reached",
    description: "Unit Alpha-1 arrived at designated checkpoint",
    severity: "low",
    entityId: "S001",
    entityType: "soldier",
    location: [40.7282, -73.9942],
  },
  {
    id: "E003",
    timestamp: "2024-01-15T14:25:30Z",
    type: "incident",
    title: "Medical Alert",
    description: "Critical vitals detected for Unit Bravo-2",
    severity: "critical",
    entityId: "S002",
    entityType: "soldier",
    location: [40.7505, -73.9934],
  },
  // Add more events...
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `E${String(i + 4).padStart(3, '0')}`,
    timestamp: new Date(Date.now() - (i + 1) * 60000).toISOString(),
    type: ["movement", "alert", "communication", "incident"][Math.floor(Math.random() * 4)] as any,
    title: `Event ${i + 4}`,
    description: `Description for event ${i + 4}`,
    severity: ["low", "medium", "high", "critical"][Math.floor(Math.random() * 4)] as any,
    entityId: `${Math.random() > 0.5 ? 'D' : 'S'}${String(Math.floor(Math.random() * 3) + 1).padStart(3, '0')}`,
    entityType: Math.random() > 0.5 ? "drone" : "soldier" as any,
    location: [40.7 + Math.random() * 0.1, -74 + Math.random() * 0.1] as [number, number],
  })),
];

export default function IncidentTimeline() {
  const [events] = useState<TimelineEvent[]>(mockEvents.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");

  // Calculate timeline bounds
  const timelineStart = new Date(Math.min(...events.map(e => new Date(e.timestamp).getTime())));
  const timelineEnd = new Date(Math.max(...events.map(e => new Date(e.timestamp).getTime())));
  const totalDuration = timelineEnd.getTime() - timelineStart.getTime();

  // Playback simulation
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime(prev => {
        const next = prev + (1000 * playbackSpeed);
        return next > totalDuration ? 0 : next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, totalDuration]);

  // Filter events
  const filteredEvents = events.filter(event => {
    const typeMatch = filterType === "all" || event.type === filterType;
    const severityMatch = filterSeverity === "all" || event.severity === filterSeverity;
    return typeMatch && severityMatch;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-military-crimson";
      case "high": return "bg-military-warning";
      case "medium": return "bg-military-olive";
      default: return "bg-military-soldier";
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case "alert": return AlertTriangle;
      case "movement": return MapPin;
      case "communication": return Camera;
      case "incident": return FileText;
      default: return Clock;
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Incident Timeline & Forensic Replay</h1>
          <p className="text-muted-foreground">Historical event analysis and replay capabilities</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Generate KML
          </Button>
        </div>
      </div>

      {/* Timeline Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Clock className="h-5 w-5 mr-2 text-military-olive" />
              Timeline Replay Controls
            </div>
            <div className="text-sm text-muted-foreground">
              {formatDuration(currentTime)} / {formatDuration(totalDuration)}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Progress Bar */}
          <div className="space-y-2">
            <Slider
              value={[currentTime]}
              max={totalDuration}
              step={1000}
              onValueChange={([value]) => setCurrentTime(value)}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{timelineStart.toLocaleTimeString()}</span>
              <span>{timelineEnd.toLocaleTimeString()}</span>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-center space-x-4">
            <Button variant="outline" size="sm" onClick={() => setCurrentTime(0)}>
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button 
              variant="default" 
              size="sm"
              onClick={() => setIsPlaying(!isPlaying)}
              className="bg-military-olive hover:bg-military-olive/80"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCurrentTime(totalDuration)}>
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>

          {/* Speed Control */}
          <div className="flex items-center justify-center space-x-2">
            <span className="text-sm text-muted-foreground">Speed:</span>
            {[0.5, 1, 2, 4].map(speed => (
              <Button
                key={speed}
                variant={playbackSpeed === speed ? "default" : "outline"}
                size="sm"
                onClick={() => setPlaybackSpeed(speed)}
              >
                {speed}x
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="h-5 w-5 mr-2 text-military-olive" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Event Type Filter */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Event Type</label>
              <div className="space-y-2">
                {["all", "movement", "alert", "communication", "incident"].map(type => (
                  <Button
                    key={type}
                    variant={filterType === type ? "default" : "outline"}
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => setFilterType(type)}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Severity Filter */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Severity</label>
              <div className="space-y-2">
                {["all", "low", "medium", "high", "critical"].map(severity => (
                  <Button
                    key={severity}
                    variant={filterSeverity === severity ? "default" : "outline"}
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => setFilterSeverity(severity)}
                  >
                    <div className={`w-3 h-3 rounded-full mr-2 ${severity !== "all" ? getSeverityColor(severity) : "bg-muted"}`} />
                    {severity.charAt(0).toUpperCase() + severity.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="pt-4 border-t border-border">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Events:</span>
                  <span className="text-foreground font-medium">{filteredEvents.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Critical:</span>
                  <span className="text-military-crimson font-medium">
                    {filteredEvents.filter(e => e.severity === "critical").length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Time Range:</span>
                  <span className="text-foreground font-medium">
                    {formatDuration(totalDuration)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Timeline Events */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-military-olive" />
              Event Timeline ({filteredEvents.length} events)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredEvents.map((event) => {
                const IconComponent = getEventIcon(event.type);
                const eventTime = new Date(event.timestamp).getTime() - timelineStart.getTime();
                const isActive = Math.abs(eventTime - currentTime) < 5000; // 5 second window
                
                return (
                  <div
                    key={event.id}
                    onClick={() => setSelectedEvent(event)}
                    className={`p-3 rounded-lg border cursor-pointer transition-military ${
                      isActive 
                        ? "border-military-olive bg-military-olive/10 shadow-md" 
                        : selectedEvent?.id === event.id
                        ? "border-military-olive bg-military-olive/5"
                        : "border-border hover:border-military-olive/50"
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-full ${getSeverityColor(event.severity)}/20`}>
                        <IconComponent className={`h-4 w-4 ${getSeverityColor(event.severity).replace('bg-', 'text-')}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-foreground truncate">{event.title}</h4>
                          <Badge className={`${getSeverityColor(event.severity)} text-white text-xs`}>
                            {event.severity}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {formatTime(event.timestamp)}
                          </span>
                          <span className="flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {event.location[0].toFixed(4)}, {event.location[1].toFixed(4)}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {event.entityType}: {event.entityId}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Event Detail Modal would go here */}
      {selectedEvent && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Event Details: {selectedEvent.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div><strong>Type:</strong> {selectedEvent.type}</div>
                <div><strong>Severity:</strong> {selectedEvent.severity}</div>
                <div><strong>Entity:</strong> {selectedEvent.entityType} {selectedEvent.entityId}</div>
                <div><strong>Timestamp:</strong> {new Date(selectedEvent.timestamp).toLocaleString()}</div>
              </div>
              <div className="space-y-2">
                <div><strong>Location:</strong> {selectedEvent.location.join(", ")}</div>
                <div><strong>Description:</strong> {selectedEvent.description}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}