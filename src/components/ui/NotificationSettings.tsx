import React from 'react';
import { 
  Settings, 
  Volume2, 
  VolumeX, 
  Mail, 
  MailX,
  MessageSquare,
  MessageSquareX,
  Bell,
  BellOff
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/contexts/NotificationContext';

interface NotificationSettingsProps {
  onClose?: () => void;
}

export function NotificationSettings({ onClose }: NotificationSettingsProps) {
  const {
    soundEnabled,
    setSoundEnabled,
    emailEnabled,
    setEmailEnabled,
    showToasts,
    setShowToasts,
    clearAllNotifications,
    notifications
  } = useNotifications();

  const criticalCount = notifications.filter(n => n.type === 'critical').length;
  const warningCount = notifications.filter(n => n.type === 'warning').length;
  const movementCount = notifications.filter(n => n.type === 'movement').length;
  const statusCount = notifications.filter(n => n.type === 'status').length;

  return (
    <Card className="w-96 max-w-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Notification Settings</span>
          </div>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
              ×
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Alert Types */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-foreground">Alert Types</h4>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Critical</span>
                <span className="font-medium text-red-600">{criticalCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Warning</span>
                <span className="font-medium text-yellow-600">{warningCount}</span>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Movement</span>
                <span className="font-medium text-blue-600">{movementCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="font-medium text-green-600">{statusCount}</span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Notification Settings */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-foreground">Notification Methods</h4>
          
          <div className="space-y-3">
            {/* Sound Alerts */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-blue-600" />
                ) : (
                  <VolumeX className="h-4 w-4 text-gray-400" />
                )}
                <div>
                  <Label className="text-sm font-medium">Sound Alerts</Label>
                  <p className="text-xs text-muted-foreground">Audio notifications for alerts</p>
                </div>
              </div>
              <Switch
                checked={soundEnabled}
                onCheckedChange={setSoundEnabled}
              />
            </div>

            {/* Email Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {emailEnabled ? (
                  <Mail className="h-4 w-4 text-green-600" />
                ) : (
                  <MailX className="h-4 w-4 text-gray-400" />
                )}
                <div>
                  <Label className="text-sm font-medium">Email Notifications</Label>
                  <p className="text-xs text-muted-foreground">Send critical alerts via email</p>
                </div>
              </div>
              <Switch
                checked={emailEnabled}
                onCheckedChange={setEmailEnabled}
              />
            </div>

            {/* Toast Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {showToasts ? (
                  <MessageSquare className="h-4 w-4 text-purple-600" />
                ) : (
                  <MessageSquareX className="h-4 w-4 text-gray-400" />
                )}
                <div>
                  <Label className="text-sm font-medium">Toast Messages</Label>
                  <p className="text-xs text-muted-foreground">Pop-up notifications on screen</p>
                </div>
              </div>
              <Switch
                checked={showToasts}
                onCheckedChange={setShowToasts}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Sound Preview */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-foreground">Test Sounds</h4>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!soundEnabled}
              className="text-xs h-8"
              onClick={() => {
                // Test critical sound
                import('@/utils/notificationSounds').then(({ NotificationSounds }) => {
                  NotificationSounds.getInstance().playCriticalAlert();
                });
              }}
            >
              🔴 Critical
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!soundEnabled}
              className="text-xs h-8"
              onClick={() => {
                // Test warning sound
                import('@/utils/notificationSounds').then(({ NotificationSounds }) => {
                  NotificationSounds.getInstance().playWarningAlert();
                });
              }}
            >
              🟡 Warning
            </Button>
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="space-y-2">
          <Button
            variant="destructive"
            size="sm"
            onClick={clearAllNotifications}
            className="w-full text-xs h-8"
            disabled={notifications.length === 0}
          >
            Clear All Notifications ({notifications.length})
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}