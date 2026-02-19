import { describe, it, expect } from 'vitest';
import {
  calculateRecentStats,
  calculateOverallStats,
  createCompactStats,
  restoreFromCompactStats,
} from '../../lib/statsCalculations';
import type { CumulativeStats } from '../../hooks/useStatisticalDatabase';

describe('statsCalculations', () => {
  const mockCumulativeStats: CumulativeStats = {
    totalSessions: 2,
    totalContractions: 5,
    overallAverageDuration: 45,
    overallFrequency: 3.5,
    longestContraction: 60,
    shortestContraction: 30,
    sessionHistory: [
      {
        sessionId: 'sess1',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        contractions: [
          {
            duration: 30,
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          },
          {
            duration: 40,
            timestamp: new Date(Date.now() - 115 * 60 * 1000).toISOString(), // 115 min ago
          },
        ],
        stats: {
          total: 2,
          averageDuration: 35,
          minDuration: 30,
          maxDuration: 40,
          frequency: 2.4,
        },
      },
      {
        sessionId: 'sess2',
        createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 min ago
        updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        contractions: [
          {
            duration: 50,
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          },
          {
            duration: 55,
            timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
          },
          {
            duration: 60,
            timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
          },
        ],
        stats: {
          total: 3,
          averageDuration: 55,
          minDuration: 50,
          maxDuration: 60,
          frequency: 9,
        },
      },
    ],
  };

  describe('calculateRecentStats', () => {
    it('should calculate stats for contractions in the past hour', () => {
      const recentStats = calculateRecentStats(mockCumulativeStats);

      expect(recentStats).not.toBeNull();
      expect(recentStats?.totalContractions).toBe(3); // Only sess2 contractions
      expect(recentStats?.averageDuration).toBe(55); // (50 + 55 + 60) / 3
      expect(recentStats?.timeRange).toBe('recent');
    });

    it('should return stats based on most recent contraction data, even if old', () => {
      const oldStats: CumulativeStats = {
        ...mockCumulativeStats,
        sessionHistory: [
          {
            ...mockCumulativeStats.sessionHistory[0],
            contractions: [
              {
                duration: 30,
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
              },
            ],
          },
        ],
      };

      const recentStats = calculateRecentStats(oldStats);
      expect(recentStats).not.toBeNull();
      expect(recentStats?.totalContractions).toBe(1);
    });

    it('should return null if cumulativeStats is null', () => {
      const recentStats = calculateRecentStats(null);
      expect(recentStats).toBeNull();
    });

    it('should calculate frequency correctly for recent contractions', () => {
      const recentStats = calculateRecentStats(mockCumulativeStats);

      expect(recentStats).not.toBeNull();
      expect(recentStats?.frequency).toBeGreaterThan(0);
      // Frequency should be contractions per hour
      expect(recentStats?.frequency).toBeLessThan(100); // Sanity check
    });
  });

  describe('calculateOverallStats', () => {
    it('should return overall stats from cumulativeStats', () => {
      const overallStats = calculateOverallStats(mockCumulativeStats);

      expect(overallStats).not.toBeNull();
      expect(overallStats?.totalContractions).toBe(5);
      expect(overallStats?.averageDuration).toBe(47);
      expect(overallStats?.frequency).toBeCloseTo(2.31, 2);
      expect(overallStats?.timeRange).toBe('overall');
    });

    it('should return null if cumulativeStats is null', () => {
      const overallStats = calculateOverallStats(null);
      expect(overallStats).toBeNull();
    });

    it('should return null if no contractions', () => {
      const emptyStats: CumulativeStats = {
        ...mockCumulativeStats,
        totalContractions: 0,
      };

      const overallStats = calculateOverallStats(emptyStats);
      expect(overallStats).toBeNull();
    });
  });

  describe('createCompactStats', () => {
    it('should create compact stats without session history', () => {
      const compactStats = createCompactStats(mockCumulativeStats);

      expect(compactStats.totalSessions).toBe(2);
      expect(compactStats.totalContractions).toBe(5);
      expect(compactStats.averageDuration).toBe(45);
      expect(compactStats.frequency).toBe(3.5);
      expect(compactStats.longestContraction).toBe(60);
      expect(compactStats.shortestContraction).toBe(30);
      expect(compactStats.exportedAt).toBeDefined();
      expect(new Date(compactStats.exportedAt).getTime()).toBeGreaterThan(0);
    });

    it('should produce significantly smaller data than full stats', () => {
      const compactStats = createCompactStats(mockCumulativeStats);
      const compactSize = JSON.stringify(compactStats).length;
      const fullSize = JSON.stringify(mockCumulativeStats).length;

      expect(compactSize).toBeLessThan(fullSize);
      // Compact should be at least 50% smaller
      expect(compactSize).toBeLessThan(fullSize * 0.5);
    });
  });

  describe('restoreFromCompactStats', () => {
    it('should restore CumulativeStats from compact format', () => {
      const compactStats = createCompactStats(mockCumulativeStats);
      const restored = restoreFromCompactStats(compactStats);

      expect(restored.totalSessions).toBe(2);
      expect(restored.totalContractions).toBe(5);
      expect(restored.overallAverageDuration).toBe(45);
      expect(restored.overallFrequency).toBe(3.5);
      expect(restored.longestContraction).toBe(60);
      expect(restored.shortestContraction).toBe(30);
      expect(restored.sessionHistory).toEqual([]);
    });

    it('should produce empty session history', () => {
      const compactStats = createCompactStats(mockCumulativeStats);
      const restored = restoreFromCompactStats(compactStats);

      expect(restored.sessionHistory).toHaveLength(0);
    });

    it('should preserve all summary statistics', () => {
      const compactStats = createCompactStats(mockCumulativeStats);
      const restored = restoreFromCompactStats(compactStats);

      expect(restored.totalSessions).toBe(mockCumulativeStats.totalSessions);
      expect(restored.totalContractions).toBe(mockCumulativeStats.totalContractions);
      expect(restored.overallAverageDuration).toBe(mockCumulativeStats.overallAverageDuration);
      expect(restored.overallFrequency).toBe(mockCumulativeStats.overallFrequency);
      expect(restored.longestContraction).toBe(mockCumulativeStats.longestContraction);
      expect(restored.shortestContraction).toBe(mockCumulativeStats.shortestContraction);
    });
  });

  describe('Round-trip conversion', () => {
    it('should preserve summary stats through compact conversion', () => {
      const original = mockCumulativeStats;
      const compact = createCompactStats(original);
      const restored = restoreFromCompactStats(compact);

      expect(restored.totalSessions).toBe(original.totalSessions);
      expect(restored.totalContractions).toBe(original.totalContractions);
      expect(restored.overallAverageDuration).toBe(original.overallAverageDuration);
      expect(restored.overallFrequency).toBe(original.overallFrequency);
    });
  });
});
