import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useLocationData } from '@/hooks/useLocationData';
import { NotificationSounds } from '@/utils/notificationSounds';
import { toast } from '@/hooks/use-toast';

export interface Notification {
  id: string;
  type: 'critical' | 'warning' | 'movement' | 'status' | 'email';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  source: 'drone' | 'soldier' | 'system';
  priority: 'high' | 'medium' | 'low';
  droneId?: string;
  soldierId?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotification: (id: string) => void;
  clearAllNotifications: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  emailEnabled: boolean;
  setEmailEnabled: (enabled: boolean) => void;
  showToasts: boolean;
  setShowToasts: (enabled: boolean) => void;
  isConnected: boolean;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

interface NotificationProviderProps {
  children: React.ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [showToasts, setShowToasts] = useState(true);
  const { data: locationData, isConnected } = useLocationData();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previousDataRef = useRef<any>(null);
  const soundSystem = useRef(NotificationSounds.getInstance());

  // Initialize audio for sound alerts
  useEffect(() => {
    audioRef.current = new Audio();
    // Using a data URL for a simple beep sound
    audioRef.current.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmoCBDJ+w+/bfzE3...';
    audioRef.current.volume = 0.5;
  }, []);

  // Play sound notification with improved sound system
  const playNotificationSound = async (type: Notification['type']) => {
    if (!soundEnabled) return;
    
    try {
      soundSystem.current.setEnabled(soundEnabled);
      
      switch (type) {
        case 'critical':
          await soundSystem.current.playCriticalAlert();
          break;
        case 'warning':
          await soundSystem.current.playWarningAlert();
          break;
        case 'movement':
          await soundSystem.current.playMovementAlert();
          break;
        case 'email':
          await soundSystem.current.playEmailAlert();
          break;
        case 'status':
          await soundSystem.current.playStatusAlert();
          break;
        default:
          await soundSystem.current.playInfoAlert();
      }
    } catch (error) {
      console.warn('Failed to play notification sound:', error);
    }
  };

  // Add new notification with toast support
  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      isRead: false,
    };

    setNotifications(prev => [newNotification, ...prev].slice(0, 50)); // Keep last 50 notifications
    
    // Play sound based on notification type
    playNotificationSound(newNotification.type);

    // Show toast notification for important alerts
    if (showToasts && (newNotification.type === 'critical' || newNotification.type === 'warning')) {
      const getToastVariant = () => {
        switch (newNotification.type) {
          case 'critical': return 'destructive' as const;
          case 'warning': return 'default' as const;
          default: return 'default' as const;
        }
      };

      toast({
        title: newNotification.title,
        description: newNotification.message,
        variant: getToastVariant(),
        duration: newNotification.type === 'critical' ? 10000 : 5000,
      });
    }

    // Send email notification if enabled
    if (emailEnabled && (newNotification.type === 'critical' || newNotification.type === 'warning')) {
      sendEmailNotification(newNotification);
    }

    return newNotification;
  };

  // Send email notification (mock implementation)
  const sendEmailNotification = (notification: Notification) => {
    console.log('📧 Email notification sent:', {
      to: 'commander@defense.mil',
      subject: `${notification.type.toUpperCase()}: ${notification.title}`,
      body: notification.message,
      timestamp: notification.timestamp
    });
  };

  // Monitor location data for movement updates
  useEffect(() => {
    if (!locationData || !previousDataRef.current) {
      previousDataRef.current = locationData;
      return;
    }

    const previousData = previousDataRef.current;
    
    // Check for drone movements
    locationData.drones?.forEach(drone => {
      const previousDrone = previousData.drones?.find((d: any) => d.id === drone.id);
      if (previousDrone) {
        const distance = calculateDistance(
          previousDrone.lat, previousDrone.lng,
          drone.lat, drone.lng
        );
        
        if (distance > 0.001) { // Significant movement
          addNotification({
            type: 'movement',
            title: 'Drone Movement',
            message: `${drone.id} moved ${(distance * 1000).toFixed(0)}m from previous position`,
            source: 'drone',
            priority: 'low',
            droneId: drone.id
          });
        }
        
        // Check for status changes
        if (previousDrone.status !== drone.status) {
          const notificationType = drone.status === 'critical' ? 'critical' : 
                                 drone.status === 'warning' ? 'warning' : 'status';
          
          addNotification({
            type: notificationType,
            title: 'Drone Status Change',
            message: `${drone.id} status changed from ${previousDrone.status} to ${drone.status}`,
            source: 'drone',
            priority: notificationType === 'critical' ? 'high' : 'medium',
            droneId: drone.id
          });
        }
      }
    });

    // Check for soldier movements and status changes
    locationData.soldiers?.forEach(soldier => {
      const previousSoldier = previousData.soldiers?.find((s: any) => s.id === soldier.id);
      if (previousSoldier) {
        const distance = calculateDistance(
          previousSoldier.lat, previousSoldier.lng,
          soldier.lat, soldier.lng
        );
        
        if (distance > 0.0005) { // Soldier movement threshold
          addNotification({
            type: 'movement',
            title: 'Soldier Movement',
            message: `${soldier.id} moved ${(distance * 1000).toFixed(0)}m from previous position`,
            source: 'soldier',
            priority: 'low',
            soldierId: soldier.id
          });
        }
        
        // Check for status changes
        if (previousSoldier.status !== soldier.status) {
          const notificationType = soldier.status === 'critical' ? 'critical' : 
                                 soldier.status === 'warning' ? 'warning' : 'status';
          
          addNotification({
            type: notificationType,
            title: 'Soldier Status Alert',
            message: `${soldier.id} status changed from ${previousSoldier.status} to ${soldier.status}`,
            source: 'soldier',
            priority: notificationType === 'critical' ? 'high' : 'medium',
            soldierId: soldier.id
          });
        }
      }
    });

    previousDataRef.current = locationData;
  }, [locationData]);

  // Monitor connection status
  useEffect(() => {
    const connectionNotification = isConnected 
      ? {
          type: 'status' as const,
          title: 'Connection Restored',
          message: 'Successfully connected to backend server',
          source: 'system' as const,
          priority: 'medium' as const
        }
      : {
          type: 'warning' as const,
          title: 'Connection Lost',
          message: 'Lost connection to backend server',
          source: 'system' as const,
          priority: 'high' as const
        };

    const timeoutId = setTimeout(() => {
      addNotification(connectionNotification);
    }, 1000); // Delay to avoid initial connection notifications

    return () => clearTimeout(timeoutId);
  }, [isConnected]);

  // Generate sample notifications on startup
  useEffect(() => {
    const sampleNotifications = [
      {
        type: 'critical' as const,
        title: 'Low Battery Alert',
        message: 'Drone D001 battery level critical: 12%',
        source: 'drone' as const,
        priority: 'high' as const,
        droneId: 'D001'
      },
      {
        type: 'warning' as const,
        title: 'Signal Degradation',
        message: 'Soldier S002 signal strength below 70%',
        source: 'soldier' as const,
        priority: 'medium' as const,
        soldierId: 'S002'
      },
      {
        type: 'email' as const,
        title: 'Mission Update',
        message: 'New operational directive received from HQ',
        source: 'system' as const,
        priority: 'medium' as const
      }
    ];

    const timer = setTimeout(() => {
      sampleNotifications.forEach((notification, index) => {
        setTimeout(() => addNotification(notification), index * 2000);
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  // Calculate distance between two coordinates
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, isRead: true } : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, isRead: true }))
    );
  };

  const clearNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotification,
    clearAllNotifications,
    soundEnabled,
    setSoundEnabled,
    emailEnabled,
    setEmailEnabled,
    showToasts,
    setShowToasts,
    isConnected,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}