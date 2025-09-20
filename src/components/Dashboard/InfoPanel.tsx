import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Plane, 
  Users, 
  AlertTriangle, 
  Activity,
  Clock,
  Radio,
  Battery,
  MapPin
} from "lucide-react";

// Mock data for the info panel
const stats = {
  activeDrones: 12,
  soldiersMonitored: 48,
  activeAlerts: 3,
  totalMissions: 7,
};

const recentEvents = [
  {
    id: 1,
    type: "alert",
    message: "Drone Eagle-2 low battery warning",
    time: "2 min ago",
    severity: "warning",
  },
  {
    id: 2,
    type: "update",
    message: "Unit Alpha-1 reached checkpoint",
    time: "5 min ago",
    severity: "info",
  },
  {
    id: 3,
    type: "alert",
    message: "Soldier vitals critical - Unit Bravo-2",
    time: "8 min ago",
    severity: "critical",
  },
  {
    id: 4,
    type: "update",
    message: "Falcon-1 mission completed",
    time: "12 min ago",
    severity: "success",
  },
  {
    id: 5,
    type: "info",
    message: "Weather update: Clear skies",
    time: "15 min ago",
    severity: "info",
  },
];

export function InfoPanel() {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-military-crimson";
      case "warning":
        return "bg-military-warning";
      case "success":
        return "bg-military-success";
      default:
        return "bg-military-soldier";
    }
  };

  const getSeverityIcon = (type: string) => {
    switch (type) {
      case "alert":
        return AlertTriangle;
      case "update":
        return Activity;
      default:
        return Radio;
    }
  };

  return (
    <div className="w-64 bg-card border-l border-border flex flex-col">
      {/* Quick Stats */}
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground mb-4">Mission Overview</h2>
        <div className="grid grid-cols-2 gap-3">
          <Card className="transition-military hover:shadow-md">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-lg bg-military-drone/20">
                  <Plane className="h-4 w-4 text-military-drone" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{stats.activeDrones}</div>
                  <div className="text-xs text-muted-foreground">Active Drones</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="transition-military hover:shadow-md">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-lg bg-military-soldier/20">
                  <Users className="h-4 w-4 text-military-soldier" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{stats.soldiersMonitored}</div>
                  <div className="text-xs text-muted-foreground">Soldiers</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="transition-military hover:shadow-md">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-lg bg-military-warning/20">
                  <AlertTriangle className="h-4 w-4 text-military-warning" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{stats.activeAlerts}</div>
                  <div className="text-xs text-muted-foreground">Active Alerts</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="transition-military hover:shadow-md">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-lg bg-military-olive/20">
                  <MapPin className="h-4 w-4 text-military-olive" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{stats.totalMissions}</div>
                  <div className="text-xs text-muted-foreground">Missions</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Live Activity Feed */}
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-border">
          <h3 className="text-md font-semibold text-foreground flex items-center">
            <Activity className="h-4 w-4 mr-2 text-military-olive" />
            Live Activity Feed
          </h3>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-3">
            {recentEvents.map((event) => {
              const IconComponent = getSeverityIcon(event.type);
              return (
                <div 
                  key={event.id} 
                  className="flex items-start space-x-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-military animate-fade-in"
                >
                  <div className={`p-1.5 rounded-full ${getSeverityColor(event.severity)}/20`}>
                    <IconComponent className={`h-3 w-3 text-${event.severity === "critical" ? "military-crimson" : 
                      event.severity === "warning" ? "military-warning" : 
                      event.severity === "success" ? "military-success" : "military-soldier"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground leading-tight">{event.message}</p>
                    <div className="flex items-center mt-1 space-x-2">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{event.time}</span>
                      <Badge 
                        variant={event.severity === "critical" ? "destructive" : "default"} 
                        className="text-xs px-1.5 py-0.5"
                      >
                        {event.severity}
                      </Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      {/* System Status */}
      <div className="p-4 border-t border-border">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">System Status</span>
            <Badge variant="default" className="bg-military-success text-white">
              Operational
            </Badge>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Network Signal</span>
            <div className="flex items-center space-x-1">
              <div className="flex space-x-0.5">
                {[1, 2, 3, 4, 5].map((bar) => (
                  <div 
                    key={bar}
                    className={`w-1 h-3 rounded-sm ${bar <= 4 ? 'bg-military-success' : 'bg-muted'}`}
                  />
                ))}
              </div>
              <span className="text-xs text-military-success font-medium">Strong</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Battery Level</span>
            <div className="flex items-center space-x-2">
              <Battery className="h-4 w-4 text-military-success" />
              <span className="text-xs text-military-success font-medium">87%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}