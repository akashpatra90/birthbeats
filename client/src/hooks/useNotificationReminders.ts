import { useState, useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';

export interface NotificationSettings {
  enabled: boolean;
  reminderInterval: number; // in minutes
  activeLabor: boolean; // only remind during active labor
}

const NOTIFICATION_SETTINGS_KEY = 'notification_reminder_settings';
const LAST_REMINDER_KEY = 'last_reminder_timestamp';
const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: false,
  reminderInterval: 15,
  activeLabor: true,
};

/**
 * Hook for managing browser notification reminders
 * Sends push notifications to remind users to log contractions
 */
export function useNotificationReminders() {
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const reminderIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Check browser notification support on mount
  useEffect(() => {
    const supported = 'Notification' in window;
    setIsSupported(supported);

    if (supported) {
      setPermission(Notification.permission);
      // Load saved settings
      const saved = localStorage.getItem(NOTIFICATION_SETTINGS_KEY);
      if (saved) {
        try {
          setSettings(JSON.parse(saved));
        } catch (e) {
          console.error('Failed to load notification settings:', e);
        }
      }
    }

    return () => {
      if (reminderIntervalRef.current) {
        clearInterval(reminderIntervalRef.current);
      }
    };
  }, []);

  /**
   * Request notification permission from user
   */
  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      toast.error('Notifications not supported in your browser');
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result === 'granted') {
        toast.success('Notifications enabled');
        return true;
      } else if (result === 'denied') {
        toast.error('Notification permission denied');
        return false;
      }
      return false;
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      toast.error('Failed to enable notifications');
      return false;
    }
  }, [isSupported]);

  /**
   * Update notification settings
   */
  const updateSettings = useCallback((newSettings: Partial<NotificationSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  /**
   * Send a notification reminder
   */
  const sendReminder = useCallback(() => {
    if (!isSupported || permission !== 'granted') {
      return;
    }

    try {
      new Notification('Contraction Timer Reminder', {
        body: 'Have you recorded a contraction recently? Tap to open the timer.',
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'contraction-reminder',
        requireInteraction: false,
      });

      // Update last reminder time
      localStorage.setItem(LAST_REMINDER_KEY, new Date().toISOString());
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  }, [isSupported, permission]);

  /**
   * Start reminder interval
   * Checks if a reminder should be sent based on last contraction time
   */
  const startReminders = useCallback(
    (lastContractionTime: number | null) => {
      if (!settings.enabled || !isSupported || permission !== 'granted') {
        return;
      }

      // Clear existing interval
      if (reminderIntervalRef.current) {
        clearInterval(reminderIntervalRef.current);
      }

      // Set up new interval
      reminderIntervalRef.current = setInterval(() => {
        if (!lastContractionTime) return;

        const now = Date.now();
        const timeSinceLastContraction = (now - lastContractionTime) / 1000 / 60; // in minutes
        const reminderIntervalMs = settings.reminderInterval;

        // Send reminder if enough time has passed
        if (timeSinceLastContraction >= reminderIntervalMs) {
          sendReminder();
        }
      }, 60000); // Check every minute
    },
    [settings, isSupported, permission, sendReminder]
  );

  /**
   * Stop reminder interval
   */
  const stopReminders = useCallback(() => {
    if (reminderIntervalRef.current) {
      clearInterval(reminderIntervalRef.current);
      reminderIntervalRef.current = null;
    }
  }, []);

  /**
   * Disable notifications
   */
  const disableNotifications = useCallback(() => {
    stopReminders();
    updateSettings({ enabled: false });
  }, [stopReminders, updateSettings]);

  return {
    settings,
    isSupported,
    permission,
    requestPermission,
    updateSettings,
    sendReminder,
    startReminders,
    stopReminders,
    disableNotifications,
  };
}
