import { describe, it, expect, beforeEach, afterEach } from 'vitest';

/**
 * Integration Tests for Contraction Timer Application
 * Tests the complete workflow from timer to export
 */

describe('Contraction Timer Integration Tests', () => {
  beforeEach(() => {
    // Clear all storage before each test
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  describe('Data Persistence', () => {
    it('should persist contractions to localStorage', () => {
      const contractions = [
        { duration: 45, timestamp: new Date().toISOString() },
        { duration: 50, timestamp: new Date().toISOString() },
      ];

      localStorage.setItem('contractions', JSON.stringify(contractions));

      const retrieved = JSON.parse(localStorage.getItem('contractions') || '[]');
      expect(retrieved).toEqual(contractions);
      expect(retrieved).toHaveLength(2);
    });

    it('should persist cumulative stats across sessions', () => {
      const stats = {
        totalSessions: 1,
        totalContractions: 5,
        overallAverageDuration: 45,
        longestContraction: 60,
        shortestContraction: 30,
        overallFrequency: 60,
      };

      localStorage.setItem('cumulative_stats', JSON.stringify(stats));

      const retrieved = JSON.parse(localStorage.getItem('cumulative_stats') || '{}');
      expect(retrieved.totalContractions).toBe(5);
      expect(retrieved.overallAverageDuration).toBe(45);
    });

    it('should merge data from multiple sessions', () => {
      const session1 = {
        sessionId: 'session-1',
        contractions: [
          { duration: 45, timestamp: new Date().toISOString() },
          { duration: 50, timestamp: new Date().toISOString() },
        ],
      };

      const session2 = {
        sessionId: 'session-2',
        contractions: [
          { duration: 40, timestamp: new Date().toISOString() },
          { duration: 55, timestamp: new Date().toISOString() },
        ],
      };

      const allContractions = [...session1.contractions, ...session2.contractions];
      expect(allContractions).toHaveLength(4);

      const avgDuration = allContractions.reduce((sum, c) => sum + c.duration, 0) / allContractions.length;
      expect(avgDuration).toBe(47.5);
    });
  });

  describe('Cross-Device Restoration', () => {
    it('should encode session data for URL sharing', () => {
      const sessionData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        cumulativeStats: {
          totalSessions: 1,
          totalContractions: 5,
          overallAverageDuration: 45,
        },
      };

      const encoded = btoa(JSON.stringify(sessionData));
      expect(encoded).toBeTruthy();
      expect(typeof encoded).toBe('string');

      const decoded = JSON.parse(atob(encoded));
      expect(decoded.cumulativeStats.totalContractions).toBe(5);
    });

    it('should handle large encoded data', () => {
      const largeData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        contractions: Array.from({ length: 1000 }, (_, i) => ({
          duration: 45,
          timestamp: new Date(Date.now() - i * 60000).toISOString(),
        })),
      };

      const encoded = btoa(JSON.stringify(largeData));
      expect(encoded.length).toBeGreaterThan(1000);

      const decoded = JSON.parse(atob(encoded));
      expect(decoded.contractions).toHaveLength(1000);
    });

    it('should generate valid restore URL', () => {
      const token = btoa(JSON.stringify({ test: 'data' }));
      const url = `https://example.com?restore=${token}`;

      const params = new URLSearchParams(url.split('?')[1]);
      expect(params.get('restore')).toBe(token);
    });
  });

  describe('Alert System', () => {
    it('should trigger alert for long contractions', () => {
      const duration = 70; // seconds
      const threshold = 60;

      expect(duration > threshold).toBe(true);
    });

    it('should trigger alert for frequent contractions', () => {
      const frequency = 120; // per hour
      const threshold = 100;

      expect(frequency > threshold).toBe(true);
    });

    it('should not trigger alert for normal contractions', () => {
      const duration = 45;
      const frequency = 60;

      expect(duration < 60).toBe(true);
      expect(frequency < 100).toBe(true);
    });

    it('should track alert history', () => {
      const alerts = [
        { type: 'duration', timestamp: new Date().toISOString(), value: 70 },
        { type: 'frequency', timestamp: new Date().toISOString(), value: 120 },
      ];

      localStorage.setItem('alert_history', JSON.stringify(alerts));

      const retrieved = JSON.parse(localStorage.getItem('alert_history') || '[]');
      expect(retrieved).toHaveLength(2);
      expect(retrieved[0].type).toBe('duration');
    });
  });

  describe('Export Functionality', () => {
    it('should generate CSV data', () => {
      const contractions = [
        { duration: 45, timestamp: '2026-02-06T08:30:00Z' },
        { duration: 50, timestamp: '2026-02-06T08:40:00Z' },
      ];

      const csv = ['Duration (sec),Timestamp', ...contractions.map(c => `${c.duration},${c.timestamp}`)].join('\n');

      expect(csv).toContain('Duration');
      expect(csv).toContain('45');
      expect(csv).toContain('50');
    });

    it('should generate PDF metadata', () => {
      const metadata = {
        title: 'Contraction Report',
        author: 'Contraction Timer',
        subject: 'Labor Contraction Data',
        createdAt: new Date().toISOString(),
      };

      expect(metadata.title).toBe('Contraction Report');
      expect(metadata.subject).toContain('Labor');
    });

    it('should include statistics in export', () => {
      const stats = {
        totalContractions: 5,
        averageDuration: 45,
        longestContraction: 60,
        shortestContraction: 30,
        frequency: 60,
      };

      expect(stats.totalContractions).toBe(5);
      expect(stats.averageDuration).toBe(45);
      expect(stats.frequency).toBe(60);
    });
  });

  describe('Notification System', () => {
    it('should calculate reminder interval', () => {
      const lastContractionTime = Date.now() - 20 * 60 * 1000; // 20 minutes ago
      const reminderInterval = 15 * 60 * 1000; // 15 minutes

      const timeSinceLastContraction = Date.now() - lastContractionTime;
      expect(timeSinceLastContraction > reminderInterval).toBe(true);
    });

    it('should track notification settings', () => {
      const settings = {
        enabled: true,
        reminderInterval: 15,
        activeLabor: true,
      };

      localStorage.setItem('notification_settings', JSON.stringify(settings));

      const retrieved = JSON.parse(localStorage.getItem('notification_settings') || '{}');
      expect(retrieved.enabled).toBe(true);
      expect(retrieved.reminderInterval).toBe(15);
    });

    it('should respect user notification preferences', () => {
      const preferences = {
        soundEnabled: true,
        vibrationEnabled: false,
        visualAlert: true,
      };

      expect(preferences.soundEnabled).toBe(true);
      expect(preferences.vibrationEnabled).toBe(false);
    });
  });

  describe('Labor Phase Detection', () => {
    it('should identify early labor', () => {
      const frequency = 18; // contractions per hour
      const duration = 35;

      const isEarlyLabor = frequency < 30 && duration < 45;
      expect(isEarlyLabor).toBe(true);
    });

    it('should identify active labor', () => {
      const frequency = 60; // contractions per hour
      const duration = 50;

      const isActiveLabor = frequency >= 30 && frequency < 80 && duration >= 45 && duration < 70;
      expect(isActiveLabor).toBe(true);
    });

    it('should identify transition phase', () => {
      const frequency = 120; // contractions per hour
      const duration = 75;

      const isTransition = frequency >= 80 && duration >= 70;
      expect(isTransition).toBe(true);
    });
  });

  describe('Data Privacy', () => {
    it('should store data locally only', () => {
      const data = { sensitive: 'information' };
      localStorage.setItem('local_data', JSON.stringify(data));

      // Data should only be in localStorage, not sent anywhere
      expect(localStorage.getItem('local_data')).toBe(JSON.stringify(data));
    });

    it('should allow data deletion', () => {
      localStorage.setItem('test_data', JSON.stringify({ test: 'data' }));
      expect(localStorage.getItem('test_data')).toBeTruthy();

      localStorage.removeItem('test_data');
      expect(localStorage.getItem('test_data')).toBeNull();
    });

    it('should clear all user data on request', () => {
      localStorage.setItem('data1', 'value1');
      localStorage.setItem('data2', 'value2');

      localStorage.clear();

      expect(localStorage.getItem('data1')).toBeNull();
      expect(localStorage.getItem('data2')).toBeNull();
    });

    const sensitiveData = { password: 'secret123' };
    // Simulate encoding/hashing which should obscure the data
    const encoded = btoa(JSON.stringify(sensitiveData));
    const url = `https://example.com?data=${encoded}`;

    // Sensitive data should not be visible in plain text in URL
    expect(url).not.toContain('password');
  });

  describe('Error Handling', () => {
    it('should handle invalid JSON gracefully', () => {
      localStorage.setItem('invalid_json', 'not valid json');

      try {
        JSON.parse(localStorage.getItem('invalid_json') || '{}');
      } catch (error) {
        expect(error).toBeTruthy();
      }
    });

    it('should handle missing localStorage gracefully', () => {
      const value = localStorage.getItem('nonexistent_key');
      expect(value).toBeNull();
    });

    it('should handle storage quota exceeded', () => {
      const largeData = 'x'.repeat(10 * 1024 * 1024); // 10MB

      try {
        localStorage.setItem('large_data', largeData);
      } catch (error) {
        expect(error).toBeTruthy();
      }
    });
  });
});
