import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { NotificationSettings } from '@/components/NotificationSettings';

// Mock Notification API
Object.defineProperty(window, 'Notification', {
  value: vi.fn(),
  writable: true,
});

describe('NotificationSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should render the notifications button', () => {
    render(<NotificationSettings lastContractionTime={null} />);
    const button = screen.getByText('Alerts');
    expect(button).toBeInTheDocument();
  });

  it('should open dialog when button is clicked', async () => {
    render(<NotificationSettings lastContractionTime={null} />);
    const button = screen.getByText('Alerts');
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('Notification Reminders')).toBeInTheDocument();
    });
  });

  it('should show enable button when notifications are disabled', async () => {
    render(<NotificationSettings lastContractionTime={null} />);
    const button = screen.getByText('Alerts');
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('Enable Notifications')).toBeInTheDocument();
    });
  });

  it('should display interval options when enabled', async () => {
    localStorage.setItem('notification_reminder_settings', JSON.stringify({
      enabled: true,
      reminderInterval: 15,
    }));

    render(<NotificationSettings lastContractionTime={null} />);
    const button = screen.getByText('Alerts');
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('10m')).toBeInTheDocument();
      expect(screen.getByText('15m')).toBeInTheDocument();
      expect(screen.getByText('20m')).toBeInTheDocument();
    });
  });

  it('should handle last contraction time prop', () => {
    const lastContractionTime = Date.now() - 10 * 60 * 1000; // 10 minutes ago
    const { container } = render(<NotificationSettings lastContractionTime={lastContractionTime} />);
    expect(container).toBeTruthy();
  });

  it('should handle null last contraction time', () => {
    const { container } = render(<NotificationSettings lastContractionTime={null} />);
    expect(container).toBeTruthy();
  });

  it('should be accessible with keyboard navigation', async () => {
    render(<NotificationSettings lastContractionTime={null} />);
    const button = screen.getByText('Alerts');

    // Simulate keyboard navigation
    button.focus();
    expect(button).toHaveFocus();

    fireEvent.keyDown(button, { key: 'Enter', code: 'Enter' });
    await waitFor(() => {
      expect(screen.getByText('Notification Reminders')).toBeInTheDocument();
    });
  });

  it('should display proper styling based on state', async () => {
    render(<NotificationSettings lastContractionTime={null} />);
    const button = screen.getByText('Alerts');

    // Button should have outline variant when disabled
    expect(button).toHaveClass('border-2');
  });

  it('should handle disabled state gracefully', () => {
    // Mock Notification as unsupported
    Object.defineProperty(window, 'Notification', {
      value: undefined,
      writable: true,
    });

    const { container } = render(<NotificationSettings lastContractionTime={null} />);
    expect(container).toBeTruthy();
  });

  it('should preserve settings across renders', async () => {
    const { rerender } = render(<NotificationSettings lastContractionTime={null} />);

    const button = screen.getByText('Alerts');
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('Notification Reminders')).toBeInTheDocument();
    });

    rerender(<NotificationSettings lastContractionTime={Date.now()} />);

    await waitFor(() => {
      expect(screen.getByText('Notification Reminders')).toBeInTheDocument();
    });
  });
});
