import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Bell, BellOff, Check } from 'lucide-react';
import { useNotificationReminders } from '@/hooks/useNotificationReminders';
import { toast } from 'sonner';

interface NotificationSettingsProps {
  lastContractionTime: number | null;
}

/**
 * Component for managing notification reminder settings
 * Allows users to enable/disable and configure browser notifications
 */
export function NotificationSettings({ lastContractionTime }: NotificationSettingsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const {
    settings,
    isSupported,
    permission,
    requestPermission,
    updateSettings,
    startReminders,
    stopReminders,
  } = useNotificationReminders();

  // Start reminders when component mounts or settings change
  useEffect(() => {
    if (settings.enabled && permission === 'granted') {
      startReminders(lastContractionTime);
    } else {
      stopReminders();
    }

    return () => {
      stopReminders();
    };
  }, [settings.enabled, permission, lastContractionTime, startReminders, stopReminders]);

  const handleEnableNotifications = async () => {
    if (!isSupported) {
      toast.error('Notifications not supported in your browser');
      return;
    }

    if (permission === 'granted') {
      updateSettings({ enabled: true });
      toast.success('Notifications enabled');
    } else if (permission === 'default') {
      const granted = await requestPermission();
      if (granted) {
        updateSettings({ enabled: true });
      }
    } else {
      toast.error('Notification permission denied. Please enable in browser settings.');
    }
  };

  const handleDisableNotifications = () => {
    updateSettings({ enabled: false });
    stopReminders();
    toast.success('Notifications disabled');
  };

  const handleIntervalChange = (interval: number) => {
    updateSettings({ reminderInterval: interval });
    toast.success(`Reminder interval set to ${interval} minutes`);
  };

  if (!isSupported) {
    return (
      <Button
        variant="outline"
        size="sm"
        disabled
        className="gap-2 border-2 border-gray-200 opacity-50"
      >
        <BellOff className="w-4 h-4" />
        Notifications
      </Button>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant={settings.enabled ? 'default' : 'outline'}
          size="sm"
          className={`gap-2 border-2 ${
            settings.enabled
              ? 'bg-blue-600 border-blue-600 hover:bg-blue-700'
              : 'border-gray-200 hover:bg-gray-50'
          }`}
        >
          <Bell className="w-4 h-4" />
          Alerts
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            Notification Reminders
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status */}
          <div className="p-4 rounded-lg border-2 border-blue-100 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                  {settings.enabled ? 'Notifications Enabled' : 'Notifications Disabled'}
                </p>
                <p className="text-xs text-blue-800 dark:text-blue-200 mt-1">
                  {permission === 'granted'
                    ? 'You will receive reminders to log contractions'
                    : 'Enable notifications to receive reminders'}
                </p>
              </div>
              {settings.enabled && <Check className="w-5 h-5 text-green-600" />}
            </div>
          </div>

          {/* Enable/Disable Button */}
          {!settings.enabled ? (
            <Button
              onClick={handleEnableNotifications}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              Enable Notifications
            </Button>
          ) : (
            <Button
              onClick={handleDisableNotifications}
              variant="outline"
              className="w-full border-2 border-red-200 text-red-600 hover:bg-red-50"
            >
              Disable Notifications
            </Button>
          )}

          {/* Reminder Interval Settings */}
          {settings.enabled && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Reminder Interval
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[10, 15, 20].map(interval => (
                  <Button
                    key={interval}
                    onClick={() => handleIntervalChange(interval)}
                    variant={settings.reminderInterval === interval ? 'default' : 'outline'}
                    className={`text-sm ${
                      settings.reminderInterval === interval
                        ? 'bg-blue-600 border-blue-600 hover:bg-blue-700'
                        : 'border-2 border-gray-200'
                    }`}
                  >
                    {interval}m
                  </Button>
                ))}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Receive a reminder if no contraction is logged for {settings.reminderInterval} minutes
              </p>
            </div>
          )}

          {/* Info */}
          <div className="p-3 bg-amber-50 dark:bg-amber-950 rounded-lg border-2 border-amber-100 dark:border-amber-800">
            <p className="text-xs text-amber-900 dark:text-amber-100">
              <span className="font-semibold">Note:</span> Notifications require your browser to be open.
              Reminders will only work when the app is active or in the background.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
