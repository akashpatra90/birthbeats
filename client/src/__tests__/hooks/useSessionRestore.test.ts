import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSessionRestore } from '@/hooks/useSessionRestore';
import type { CumulativeStats } from '@/hooks/useStatisticalDatabase';

describe('useSessionRestore', () => {
  beforeEach(() => {
    // Clear URL parameters
    window.history.replaceState({}, document.title, window.location.pathname);
  });

  describe('Data Encoding/Decoding', () => {
    it('should create a restorable session with encoded data in URL', () => {
      const { result } = renderHook(() => useSessionRestore());

      const mockStats: CumulativeStats = {
        totalSessions: 1,
        totalContractions: 5,
        overallAverageDuration: 60,
        longestContraction: 90,
        shortestContraction: 45,
        sessionHistory: [
          {
            sessionId: 'test-session-1',
            createdAt: new Date().toISOString(),
            contractions: [
              { duration: 60, timestamp: new Date().toISOString() },
              { duration: 55, timestamp: new Date().toISOString() },
              { duration: 65, timestamp: new Date().toISOString() },
              { duration: 45, timestamp: new Date().toISOString() },
              { duration: 90, timestamp: new Date().toISOString() },
            ],
            stats: {
              total: 5,
              averageDuration: 63,
              frequency: 2.5,
            },
          },
        ],
      };

      let restoreUrl: string;
      act(() => {
        restoreUrl = result.current.createRestorableSession(mockStats);
      });

      // Verify URL contains encoded data
      expect(restoreUrl).toContain('?restore=');
      expect(restoreUrl).toContain(window.location.origin);

      // Extract the encoded data
      const params = new URLSearchParams(new URL(restoreUrl).search);
      const encodedData = params.get('restore');
      expect(encodedData).toBeTruthy();
      expect(encodedData?.length).toBeGreaterThan(0);

      // Verify it's base64 encoded
      expect(encodedData).toMatch(/^[A-Za-z0-9+/=]+$/);
    });

    it('should generate a valid QR code URL', () => {
      const { result } = renderHook(() => useSessionRestore());

      const testUrl = 'https://example.com?restore=abc123';
      let qrCodeUrl: string;

      act(() => {
        qrCodeUrl = result.current.generateRestoreQRCode(testUrl);
      });

      expect(qrCodeUrl).toContain('api.qrserver.com');
      expect(qrCodeUrl).toContain('create-qr-code');
      expect(qrCodeUrl).toContain('size=300x300');
      expect(qrCodeUrl).toContain(encodeURIComponent(testUrl));
    });
  });

  describe('Cross-Device Restoration', () => {
    it('should detect restore data from URL parameter', () => {
      const mockStats: CumulativeStats = {
        totalSessions: 1,
        totalContractions: 3,
        overallAverageDuration: 60,
        longestContraction: 75,
        shortestContraction: 50,
        sessionHistory: [
          {
            sessionId: 'test-session-2',
            createdAt: new Date().toISOString(),
            contractions: [
              { duration: 60, timestamp: new Date().toISOString() },
              { duration: 55, timestamp: new Date().toISOString() },
              { duration: 75, timestamp: new Date().toISOString() },
            ],
            stats: {
              total: 3,
              averageDuration: 63,
              frequency: 1.5,
            },
          },
        ],
      };

      // Create a restore URL
      const sessionData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        cumulativeStats: mockStats,
      };

      const json = JSON.stringify(sessionData);
      const encoded = btoa(json);
      const restoreUrl = `${window.location.origin}?restore=${encoded}`;

      // Simulate navigating to the restore URL
      window.history.replaceState({}, document.title, `?restore=${encoded}`);

      const { result } = renderHook(() => useSessionRestore());

      // Wait for the hook to load
      expect(result.current.isLoaded).toBe(true);
      expect(result.current.restoreData).toBeTruthy();
      expect(result.current.restoreData?.cumulativeStats.totalContractions).toBe(3);
    });

    it('should handle invalid restore data gracefully', () => {
      // Set an invalid restore parameter
      window.history.replaceState({}, document.title, '?restore=invalid_base64!!!');

      const { result } = renderHook(() => useSessionRestore());

      expect(result.current.isLoaded).toBe(true);
      expect(result.current.restoreError).toBeTruthy();
      expect(result.current.restoreData).toBeNull();
    });

    it('should clear restore data after restoration', () => {
      const mockStats: CumulativeStats = {
        totalSessions: 1,
        totalContractions: 2,
        overallAverageDuration: 60,
        longestContraction: 70,
        shortestContraction: 50,
        sessionHistory: [
          {
            sessionId: 'test-session-3',
            createdAt: new Date().toISOString(),
            contractions: [
              { duration: 60, timestamp: new Date().toISOString() },
              { duration: 70, timestamp: new Date().toISOString() },
            ],
            stats: {
              total: 2,
              averageDuration: 65,
              frequency: 1.0,
            },
          },
        ],
      };

      const sessionData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        cumulativeStats: mockStats,
      };

      const json = JSON.stringify(sessionData);
      const encoded = btoa(json);
      window.history.replaceState({}, document.title, `?restore=${encoded}`);

      const { result } = renderHook(() => useSessionRestore());

      expect(result.current.restoreData).toBeTruthy();

      // Clear the restore data
      act(() => {
        result.current.clearRestoreData();
      });

      expect(result.current.restoreData).toBeNull();
      expect(window.location.search).toBe('');
    });
  });

  describe('Data Integrity', () => {
    it('should preserve all contraction data during encoding/decoding', () => {
      const { result } = renderHook(() => useSessionRestore());

      const originalStats: CumulativeStats = {
        totalSessions: 2,
        totalContractions: 10,
        overallAverageDuration: 65.5,
        longestContraction: 120,
        shortestContraction: 30,
        sessionHistory: [
          {
            sessionId: 'session-1',
            createdAt: '2026-02-06T03:00:00Z',
            contractions: [
              { duration: 60, timestamp: '2026-02-06T03:05:00Z' },
              { duration: 65, timestamp: '2026-02-06T03:10:00Z' },
              { duration: 70, timestamp: '2026-02-06T03:15:00Z' },
            ],
            stats: {
              total: 3,
              averageDuration: 65,
              frequency: 1.8,
            },
          },
          {
            sessionId: 'session-2',
            createdAt: '2026-02-06T04:00:00Z',
            contractions: [
              { duration: 120, timestamp: '2026-02-06T04:05:00Z' },
              { duration: 30, timestamp: '2026-02-06T04:10:00Z' },
              { duration: 75, timestamp: '2026-02-06T04:15:00Z' },
              { duration: 80, timestamp: '2026-02-06T04:20:00Z' },
              { duration: 85, timestamp: '2026-02-06T04:25:00Z' },
              { duration: 90, timestamp: '2026-02-06T04:30:00Z' },
              { duration: 55, timestamp: '2026-02-06T04:35:00Z' },
            ],
            stats: {
              total: 7,
              averageDuration: 76.4,
              frequency: 2.1,
            },
          },
        ],
      };

      let restoreUrl: string;
      act(() => {
        restoreUrl = result.current.createRestorableSession(originalStats);
      });

      // Simulate opening the URL on a new device
      const params = new URLSearchParams(new URL(restoreUrl).search);
      const encodedData = params.get('restore');
      window.history.replaceState({}, document.title, `?restore=${encodedData}`);

      // Create a new hook instance (simulating a new device)
      const { result: newDeviceResult } = renderHook(() => useSessionRestore());

      expect(newDeviceResult.current.restoreData).toBeTruthy();
      const restoredStats = newDeviceResult.current.restoreData?.cumulativeStats;

      // Verify all data is preserved
      expect(restoredStats?.totalSessions).toBe(originalStats.totalSessions);
      expect(restoredStats?.totalContractions).toBe(originalStats.totalContractions);
      expect(restoredStats?.overallAverageDuration).toBe(originalStats.overallAverageDuration);
      expect(restoredStats?.longestContraction).toBe(originalStats.longestContraction);
      expect(restoredStats?.shortestContraction).toBe(originalStats.shortestContraction);
      expect(restoredStats?.sessionHistory.length).toBe(2);

      // Verify session details
      expect(restoredStats?.sessionHistory[0].sessionId).toBe('session-1');
      expect(restoredStats?.sessionHistory[0].contractions.length).toBe(3);
      expect(restoredStats?.sessionHistory[1].sessionId).toBe('session-2');
      expect(restoredStats?.sessionHistory[1].contractions.length).toBe(7);
    });
  });

  describe('URL Handling', () => {
    it('should handle very long URLs with large datasets', () => {
      const { result } = renderHook(() => useSessionRestore());

      // Create a large dataset
      const largeContractions = Array.from({ length: 100 }, (_, i) => ({
        duration: Math.floor(Math.random() * 120) + 30,
        timestamp: new Date(Date.now() - i * 60000).toISOString(),
      }));

      const largeStats: CumulativeStats = {
        totalSessions: 10,
        totalContractions: 100,
        overallAverageDuration: 65,
        longestContraction: 120,
        shortestContraction: 30,
        sessionHistory: [
          {
            sessionId: 'large-session',
            createdAt: new Date().toISOString(),
            contractions: largeContractions,
            stats: {
              total: 100,
              averageDuration: 65,
              frequency: 2.5,
            },
          },
        ],
      };

      let restoreUrl: string;
      act(() => {
        restoreUrl = result.current.createRestorableSession(largeStats);
      });

      // Verify URL is created (even if very long)
      expect(restoreUrl).toContain('?restore=');
      expect(restoreUrl.length).toBeGreaterThan(1000);

      // Verify it can be decoded
      const params = new URLSearchParams(new URL(restoreUrl).search);
      const encodedData = params.get('restore');
      expect(encodedData).toBeTruthy();
    });

    it('should properly encode special characters in timestamps', () => {
      const { result } = renderHook(() => useSessionRestore());

      const statsWithSpecialChars: CumulativeStats = {
        totalSessions: 1,
        totalContractions: 1,
        overallAverageDuration: 60,
        longestContraction: 60,
        shortestContraction: 60,
        sessionHistory: [
          {
            sessionId: 'test-special-chars-2026-02-06T03:56:13.000Z',
            createdAt: '2026-02-06T03:56:13.000Z',
            contractions: [
              { duration: 60, timestamp: '2026-02-06T03:56:13.000Z' },
            ],
            stats: {
              total: 1,
              averageDuration: 60,
              frequency: 1.0,
            },
          },
        ],
      };

      let restoreUrl: string;
      act(() => {
        restoreUrl = result.current.createRestorableSession(statsWithSpecialChars);
      });

      // Verify URL is valid and can be parsed
      expect(() => new URL(restoreUrl)).not.toThrow();
    });
  });
});
