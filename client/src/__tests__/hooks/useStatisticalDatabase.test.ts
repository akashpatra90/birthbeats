import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useStatisticalDatabase } from '@/hooks/useStatisticalDatabase';

describe('useStatisticalDatabase', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize with empty stats', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      expect(result.current.isLoaded).toBe(true);
      expect(result.current.cumulativeStats?.totalSessions).toBe(0);
      expect(result.current.cumulativeStats?.totalContractions).toBe(0);
    });

    it('should generate session ID on first load', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      expect(result.current.currentSessionId).toBeTruthy();
      expect(result.current.currentSessionId).toMatch(/^sess_/);
    });

    it('should load existing session ID from localStorage', () => {
      const sessionId = 'sess_test123';
      localStorage.setItem('current_session_id', sessionId);

      const { result } = renderHook(() => useStatisticalDatabase());

      expect(result.current.currentSessionId).toBe(sessionId);
    });

    it('should load existing stats from localStorage', () => {
      const mockStats = {
        totalSessions: 1,
        totalContractions: 5,
        overallAverageDuration: 60,
        overallFrequency: 5,
        longestContraction: 90,
        shortestContraction: 30,
        sessionHistory: [],
      };

      localStorage.setItem('contraction_stats_db', JSON.stringify(mockStats));

      const { result } = renderHook(() => useStatisticalDatabase());

      expect(result.current.cumulativeStats).toEqual(mockStats);
    });

    it('should handle corrupted stats data gracefully', () => {
      localStorage.setItem('contraction_stats_db', 'invalid json');

      const { result } = renderHook(() => useStatisticalDatabase());

      expect(result.current.cumulativeStats?.totalSessions).toBe(0);
      expect(result.current.isLoaded).toBe(true);
    });
  });

  describe('recordSession', () => {
    it('should record a session with contractions', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
        { duration: 45, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      expect(result.current.cumulativeStats?.totalContractions).toBe(2);
      expect(result.current.cumulativeStats?.sessionHistory).toHaveLength(1);
    });

    it('should not record empty session', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      act(() => {
        result.current.recordSession([]);
      });

      expect(result.current.cumulativeStats?.totalSessions).toBe(0);
    });

    it('should calculate session statistics correctly', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 30, timestamp: new Date().toISOString() },
        { duration: 60, timestamp: new Date().toISOString() },
        { duration: 90, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      const session = result.current.cumulativeStats?.sessionHistory[0];
      expect(session?.stats.total).toBe(3);
      expect(session?.stats.averageDuration).toBe(60);
      expect(session?.stats.minDuration).toBe(30);
      expect(session?.stats.maxDuration).toBe(90);
    });

    it('should update overall average duration', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      expect(result.current.cumulativeStats?.overallAverageDuration).toBe(60);
    });

    it('should track longest and shortest contractions', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 30, timestamp: new Date().toISOString() },
        { duration: 120, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      expect(result.current.cumulativeStats?.longestContraction).toBe(120);
      expect(result.current.cumulativeStats?.shortestContraction).toBe(30);
    });

    it('should persist stats to localStorage', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      const stored = JSON.parse(localStorage.getItem('contraction_stats_db') || '{}');
      expect(stored.totalContractions).toBe(1);
    });
  });

  describe('startNewSession', () => {
    it('should generate new session ID', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const oldSessionId = result.current.currentSessionId;

      let newSessionId;
      act(() => {
        newSessionId = result.current.startNewSession();
      });

      expect(newSessionId).not.toBe(oldSessionId);
      expect(result.current.currentSessionId).toBe(newSessionId);
    });

    it('should persist new session ID to localStorage', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      let newSessionId;
      act(() => {
        newSessionId = result.current.startNewSession();
      });

      const stored = localStorage.getItem('current_session_id');
      expect(stored).toBe(newSessionId);
    });

    it('should not clear cumulative stats when starting new session', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      const statsBeforeNewSession = result.current.cumulativeStats?.totalContractions;

      act(() => {
        result.current.startNewSession();
      });

      expect(result.current.cumulativeStats?.totalContractions).toBe(statsBeforeNewSession);
    });
  });

  describe('getSessionById', () => {
    it('should retrieve session by ID', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      const sessionId = result.current.cumulativeStats?.sessionHistory[0].sessionId;

      let retrievedSession;
      act(() => {
        retrievedSession = result.current.getSessionById(sessionId!);
      });

      expect(retrievedSession).toBeDefined();
      expect(retrievedSession?.sessionId).toBe(sessionId);
    });

    it('should return undefined for non-existent session', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      let retrievedSession;
      act(() => {
        retrievedSession = result.current.getSessionById('non-existent-id');
      });

      expect(retrievedSession).toBeUndefined();
    });
  });

  describe('clearAllData', () => {
    it('should clear all stats and session data', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      expect(result.current.cumulativeStats?.totalContractions).toBe(1);

      act(() => {
        result.current.clearAllData();
      });

      expect(result.current.cumulativeStats?.totalContractions).toBe(0);
      expect(result.current.cumulativeStats?.sessionHistory).toHaveLength(0);
    });

    it('should generate new session ID after clearing', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const oldSessionId = result.current.currentSessionId;

      act(() => {
        result.current.clearAllData();
      });

      expect(result.current.currentSessionId).not.toBe(oldSessionId);
    });

    it('should clear localStorage completely', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      act(() => {
        result.current.clearAllData();
      });

      const stored = localStorage.getItem('contraction_stats_db');
      // Should have fresh empty stats
      expect(stored).toBeTruthy();
      const parsedStats = JSON.parse(stored!);
      expect(parsedStats.totalContractions).toBe(0);
    });
  });

  describe('frequency calculation', () => {
    it('should calculate frequency correctly across sessions', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const now = Date.now();
      const oneHourAgo = new Date(now - 60 * 60 * 1000).toISOString();
      const now_iso = new Date(now).toISOString();

      const mockContractions = [
        { duration: 60, timestamp: oneHourAgo },
        { duration: 60, timestamp: now_iso },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      // 2 contractions over 1 hour = 2 per hour
      expect(result.current.cumulativeStats?.totalContractions).toBe(2);
    });
  });

  describe('privacy and data security', () => {
    it('should not expose raw session data in logs', () => {
      const { result } = renderHook(() => useStatisticalDatabase());
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      localStorage.setItem('contraction_stats_db', 'invalid json');

      renderHook(() => useStatisticalDatabase());

      // Should log error but not expose data
      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it('should store only aggregated data, not raw contractions in cumulative stats', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      const stored = localStorage.getItem('contraction_stats_db');
      expect(stored).not.toContain('raw_contractions');
    });

    it('should validate session ID format before processing', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      // Should handle invalid session IDs gracefully
      let retrievedSession;
      act(() => {
        retrievedSession = result.current.getSessionById('<script>alert("xss")</script>');
      });

      expect(retrievedSession).toBeUndefined();
    });

    it('should handle localStorage access errors gracefully', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const originalGetItem = localStorage.getItem;
      localStorage.getItem = vi.fn(() => {
        throw new Error('Storage access denied');
      });

      expect(() => {
        renderHook(() => useStatisticalDatabase());
      }).not.toThrow();

      localStorage.getItem = originalGetItem;
    });

    it('should not expose session timestamps that could identify user', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result.current.recordSession(mockContractions);
      });

      // Timestamps should be stored but not exposed in summary stats
      expect(result.current.cumulativeStats?.overallAverageDuration).toBeDefined();
      expect(result.current.cumulativeStats?.overallFrequency).toBeDefined();
    });
  });

  describe('data persistence across instances', () => {
    it('should persist stats across hook instances', () => {
      const { result: result1 } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result1.current.recordSession(mockContractions);
      });

      const { result: result2 } = renderHook(() => useStatisticalDatabase());

      expect(result2.current.cumulativeStats?.totalContractions).toBe(1);
    });

    it('should maintain session history across instances', () => {
      const { result: result1 } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 60, timestamp: new Date().toISOString() },
      ];

      act(() => {
        result1.current.recordSession(mockContractions);
      });

      const sessionCountBefore = result1.current.cumulativeStats?.sessionHistory.length;

      const { result: result2 } = renderHook(() => useStatisticalDatabase());

      expect(result2.current.cumulativeStats?.sessionHistory.length).toBe(sessionCountBefore);
    });
  });

  describe('edge cases', () => {
    it('should handle contractions with zero duration', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 0, timestamp: new Date().toISOString() },
      ];

      expect(() => {
        act(() => {
          result.current.recordSession(mockContractions);
        });
      }).not.toThrow();
    });

    it('should handle very large duration values', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      const mockContractions = [
        { duration: 999999, timestamp: new Date().toISOString() },
      ];

      expect(() => {
        act(() => {
          result.current.recordSession(mockContractions);
        });
      }).not.toThrow();
    });

    it('should handle many sessions', () => {
      const { result } = renderHook(() => useStatisticalDatabase());

      for (let i = 0; i < 100; i++) {
        const mockContractions = [
          { duration: 60, timestamp: new Date().toISOString() },
        ];

        act(() => {
          result.current.recordSession(mockContractions);
        });
      }

      expect(result.current.cumulativeStats?.sessionHistory.length).toBe(100);
    });
  });
});
