import React from 'react';
import { AlertTriangle, X, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/contexts/NotificationContext';
import { formatDistanceToNow } from 'date-fns';

export function NotificationBanner() {
  const { notifications, markAsRead, clearNotification } = useNotifications();
  
  // Show only the latest critical notification
  const criticalNotification = notifications.find(n => n.type === 'critical' && !n.isRead);
  
  if (!criticalNotification) return null;

  return (
    <div className="fixed top-16 left-0 right-0 z-50 bg-red-600 text-white shadow-lg animate-in slide-in-from-top duration-300">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-5 w-5 animate-pulse" />
            <div>
              <h4 className="font-semibold text-sm">{criticalNotification.title}</h4>
              <p className="text-xs opacity-90">{criticalNotification.message}</p>
            </div>
            <div className="text-xs opacity-75">
              {formatDistanceToNow(criticalNotification.timestamp, { addSuffix: true })}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => markAsRead(criticalNotification.id)}
              className="text-white hover:bg-red-700 h-8"
            >
              <Bell className="h-4 w-4 mr-1" />
              Acknowledge
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => clearNotification(criticalNotification.id)}
              className="text-white hover:bg-red-700 h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}