import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Shield, 
  Bell, 
  Monitor,
  Database,
  Wifi,
  MapPin,
  Camera,
  LogOut,
  Save
} from "lucide-react";
import { useState } from "react";

interface UserProfile {
  name: string;
  email: string;
  rank: string;
  clearanceLevel: number;
  unit: string;
}

interface SystemSettings {
  alertThresholds: {
    battery: number;
    signal: number;
    heartRate: [number, number];
    temperature: [number, number];
  };
  mapSettings: {
    showDrones: boolean;
    showSoldiers: boolean;
    showGeofencing: boolean;
    realTimeUpdates: boolean;
    satelliteView: boolean;
  };
  notifications: {
    critical: boolean;
    warnings: boolean;
    movements: boolean;
    statusUpdates: boolean;
    email: boolean;
    sound: boolean;
  };
}

export default function Settings() {
  const [profile, setProfile] = useState<UserProfile>({
    name: "Col. Abhinandan Vartaman",
    email: "Vartaman.avinandan@gmail.com",
    rank: "Lieutenant Colonel",
    clearanceLevel: 5,
    unit: "82nd Airborne Division",
  });

  const [settings, setSettings] = useState<SystemSettings>({
    alertThresholds: {
      battery: 20,
      signal: 70,
      heartRate: [60, 120],
      temperature: [97.5, 99.5],
    },
    mapSettings: {
      showDrones: true,
      showSoldiers: true,
      showGeofencing: true,
      realTimeUpdates: true,
      satelliteView: true,
    },
    notifications: {
      critical: true,
      warnings: true,
      movements: false,
      statusUpdates: true,
      email: true,
      sound: true,
    },
  });

  const updateMapSetting = (key: keyof typeof settings.mapSettings, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      mapSettings: {
        ...prev.mapSettings,
        [key]: value,
      },
    }));
  };

  const updateNotificationSetting = (key: keyof typeof settings.notifications, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value,
      },
    }));
  };

  const updateThreshold = (key: keyof typeof settings.alertThresholds, value: any) => {
    setSettings(prev => ({
      ...prev,
      alertThresholds: {
        ...prev.alertThresholds,
        [key]: value,
      },
    }));
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">System Settings</h1>
          <p className="text-muted-foreground">Configure system preferences and user profile</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
          <Button size="sm" className="bg-military-olive hover:bg-military-olive/80">
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="h-5 w-5 mr-2 text-military-olive" />
              User Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-military-olive flex items-center justify-center">
                <User className="h-8 w-8 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{profile.name}</h3>
                <p className="text-sm text-muted-foreground">{profile.rank}</p>
                <Badge className="mt-1 bg-military-navy text-white">
                  <Shield className="h-3 w-3 mr-1" />
                  Clearance Level {profile.clearanceLevel}
                </Badge>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={profile.name}
                  onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="unit">Unit Assignment</Label>
                <Input
                  id="unit"
                  value={profile.unit}
                  onChange={(e) => setProfile(prev => ({ ...prev, unit: e.target.value }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alert Thresholds */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="h-5 w-5 mr-2 text-military-olive" />
              Alert Thresholds
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Battery Threshold */}
            <div>
              <Label>Battery Alert Threshold: {settings.alertThresholds.battery}%</Label>
              <Slider
                value={[settings.alertThresholds.battery]}
                onValueChange={([value]) => updateThreshold('battery', value)}
                max={50}
                min={10}
                step={5}
                className="mt-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>10%</span>
                <span>50%</span>
              </div>
            </div>

            {/* Signal Threshold */}
            <div>
              <Label>Signal Strength Alert: {settings.alertThresholds.signal}%</Label>
              <Slider
                value={[settings.alertThresholds.signal]}
                onValueChange={([value]) => updateThreshold('signal', value)}
                max={90}
                min={50}
                step={5}
                className="mt-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>50%</span>
                <span>90%</span>
              </div>
            </div>

            {/* Heart Rate Range */}
            <div>
              <Label>Heart Rate Range: {settings.alertThresholds.heartRate[0]} - {settings.alertThresholds.heartRate[1]} BPM</Label>
              <Slider
                value={settings.alertThresholds.heartRate}
                onValueChange={(value) => updateThreshold('heartRate', value as [number, number])}
                max={150}
                min={50}
                step={5}
                className="mt-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>50 BPM</span>
                <span>150 BPM</span>
              </div>
            </div>

            {/* Temperature Range */}
            <div>
              <Label>Temperature Range: {settings.alertThresholds.temperature[0]}°F - {settings.alertThresholds.temperature[1]}°F</Label>
              <Slider
                value={settings.alertThresholds.temperature}
                onValueChange={(value) => updateThreshold('temperature', value as [number, number])}
                max={102}
                min={95}
                step={0.5}
                className="mt-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>95°F</span>
                <span>102°F</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Map Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="h-5 w-5 mr-2 text-military-olive" />
              Map Display Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Camera className="h-4 w-4 text-muted-foreground" />
                <Label>Show Drones</Label>
              </div>
              <Switch
                checked={settings.mapSettings.showDrones}
                onCheckedChange={(checked) => updateMapSetting('showDrones', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <Label>Show Soldiers</Label>
              </div>
              <Switch
                checked={settings.mapSettings.showSoldiers}
                onCheckedChange={(checked) => updateMapSetting('showSoldiers', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <Label>Show Geofencing</Label>
              </div>
              <Switch
                checked={settings.mapSettings.showGeofencing}
                onCheckedChange={(checked) => updateMapSetting('showGeofencing', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Wifi className="h-4 w-4 text-muted-foreground" />
                <Label>Real-time Updates</Label>
              </div>
              <Switch
                checked={settings.mapSettings.realTimeUpdates}
                onCheckedChange={(checked) => updateMapSetting('realTimeUpdates', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Monitor className="h-4 w-4 text-muted-foreground" />
                <Label>Satellite View</Label>
              </div>
              <Switch
                checked={settings.mapSettings.satelliteView}
                onCheckedChange={(checked) => updateMapSetting('satelliteView', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="h-5 w-5 mr-2 text-military-olive" />
              Notification Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Critical Alerts</Label>
              <Switch
                checked={settings.notifications.critical}
                onCheckedChange={(checked) => updateNotificationSetting('critical', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Warning Notifications</Label>
              <Switch
                checked={settings.notifications.warnings}
                onCheckedChange={(checked) => updateNotificationSetting('warnings', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Movement Updates</Label>
              <Switch
                checked={settings.notifications.movements}
                onCheckedChange={(checked) => updateNotificationSetting('movements', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Status Updates</Label>
              <Switch
                checked={settings.notifications.statusUpdates}
                onCheckedChange={(checked) => updateNotificationSetting('statusUpdates', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Email Notifications</Label>
              <Switch
                checked={settings.notifications.email}
                onCheckedChange={(checked) => updateNotificationSetting('email', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Sound Alerts</Label>
              <Switch
                checked={settings.notifications.sound}
                onCheckedChange={(checked) => updateNotificationSetting('sound', checked)}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Database className="h-5 w-5 mr-2 text-military-olive" />
            System Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">System Version</div>
              <div className="font-medium text-foreground">AEGIS v2.1.5</div>
            </div>
            <div>
              <div className="text-muted-foreground">Last Update</div>
              <div className="font-medium text-foreground">2024-01-15 08:30 UTC</div>
            </div>
            <div>
              <div className="text-muted-foreground">Database Status</div>
              <Badge className="bg-military-success text-white">Connected</Badge>
            </div>
            <div>
              <div className="text-muted-foreground">Active Sessions</div>
              <div className="font-medium text-foreground">12 users online</div>
            </div>
            <div>
              <div className="text-muted-foreground">Security Level</div>
              <Badge className="bg-military-navy text-white">FOUO</Badge>
            </div>
            <div>
              <div className="text-muted-foreground">Uptime</div>
              <div className="font-medium text-foreground">7d 14h 23m</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}