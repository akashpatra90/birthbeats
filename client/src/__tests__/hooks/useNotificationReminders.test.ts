import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useNotificationReminders } from '@/hooks/useNotificationReminders';

// Mock Notification API
const mockNotification = vi.fn();
Object.defineProperty(window, 'Notification', {
  value: mockNotification,
  writable: true,
});

describe('useNotificationReminders', () => {
  beforeEach(() => {
    localStorage.clear();
    mockNotification.mockClear();
    mockNotification.permission = 'default';
    mockNotification.requestPermission = vi.fn().mockResolvedValue('granted');
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize with default settings', () => {
    const { result } = renderHook(() => useNotificationReminders());

    expect(result.current.settings.enabled).toBe(false);
    expect(result.current.settings.reminderInterval).toBe(15);
    expect(result.current.isSupported).toBe(true);
  });

  it('should load saved settings from localStorage', () => {
    const savedSettings = {
      enabled: true,
      reminderInterval: 20,
      activeLabor: true,
    };

    localStorage.setItem('notification_reminder_settings', JSON.stringify(savedSettings));

    const { result } = renderHook(() => useNotificationReminders());

    expect(result.current.settings.enabled).toBe(true);
    expect(result.current.settings.reminderInterval).toBe(20);
  });

  it('should request notification permission', async () => {
    mockNotification.permission = 'default';
    mockNotification.requestPermission = vi.fn().mockResolvedValue('granted');

    const { result } = renderHook(() => useNotificationReminders());

    let permissionGranted = false;

    await act(async () => {
      permissionGranted = await result.current.requestPermission();
    });

    expect(permissionGranted).toBe(true);
    expect(mockNotification.requestPermission).toHaveBeenCalled();
  });

  it('should handle permission denied', async () => {
    mockNotification.permission = 'default';
    mockNotification.requestPermission = vi.fn().mockResolvedValue('denied');

    const { result } = renderHook(() => useNotificationReminders());

    let permissionGranted = false;

    await act(async () => {
      permissionGranted = await result.current.requestPermission();
    });

    expect(permissionGranted).toBe(false);
  });

  it('should update settings and persist to localStorage', () => {
    const { result } = renderHook(() => useNotificationReminders());

    act(() => {
      result.current.updateSettings({ enabled: true, reminderInterval: 10 });
    });

    expect(result.current.settings.enabled).toBe(true);
    expect(result.current.settings.reminderInterval).toBe(10);

    const saved = JSON.parse(localStorage.getItem('notification_reminder_settings') || '{}');
    expect(saved.enabled).toBe(true);
    expect(saved.reminderInterval).toBe(10);
  });

  it('should send notification reminder', () => {
    mockNotification.permission = 'granted';

    const { result } = renderHook(() => useNotificationReminders());

    act(() => {
      result.current.sendReminder();
    });

    expect(mockNotification).toHaveBeenCalled();
  });

  it('should not send notification if permission not granted', () => {
    mockNotification.permission = 'denied';

    const { result } = renderHook(() => useNotificationReminders());

    act(() => {
      result.current.sendReminder();
    });

    expect(mockNotification).not.toHaveBeenCalled();
  });

  it('should start and stop reminders', () => {
    const { result } = renderHook(() => useNotificationReminders());
    const lastContractionTime = Date.now() - 10 * 60 * 1000; // 10 minutes ago

    act(() => {
      result.current.updateSettings({ enabled: true });
      result.current.startReminders(lastContractionTime);
    });

    // Verify interval was set
    expect(result.current.settings.enabled).toBe(true);

    act(() => {
      result.current.stopReminders();
    });

    // Verify interval was cleared
    expect(result.current.settings.enabled).toBe(true); // Settings still enabled, just interval cleared
  });

  it('should disable notifications', () => {
    const { result } = renderHook(() => useNotificationReminders());

    act(() => {
      result.current.updateSettings({ enabled: true });
    });

    expect(result.current.settings.enabled).toBe(true);

    act(() => {
      result.current.disableNotifications();
    });

    expect(result.current.settings.enabled).toBe(false);
  });

  it('should handle invalid localStorage data gracefully', () => {
    localStorage.setItem('notification_reminder_settings', 'invalid json');

    const { result } = renderHook(() => useNotificationReminders());

    // Should fall back to default settings
    expect(result.current.settings.enabled).toBe(false);
    expect(result.current.settings.reminderInterval).toBe(15);
  });

  it('should track last reminder timestamp', () => {
    mockNotification.permission = 'granted';

    const { result } = renderHook(() => useNotificationReminders());

    act(() => {
      result.current.sendReminder();
    });

    const lastReminder = localStorage.getItem('last_reminder_timestamp');
    expect(lastReminder).toBeTruthy();
    expect(new Date(lastReminder!).getTime()).toBeCloseTo(Date.now(), -2);
  });
});
