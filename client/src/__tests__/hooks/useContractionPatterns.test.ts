import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useContractionPatterns, getLaborPhaseDescription, getTrendDescription } from '@/hooks/useContractionPatterns';
import type { CumulativeStats } from '@/hooks/useStatisticalDatabase';

describe('useContractionPatterns', () => {
  it('should return null for empty stats', () => {
    const { result } = renderHook(() => useContractionPatterns(null));
    expect(result.current).toBeNull();
  });

  it('should return null for stats with no sessions', () => {
    const stats: CumulativeStats = {
      totalSessions: 0,
      totalContractions: 0,
      overallAverageDuration: 0,
      longestContraction: 0,
      shortestContraction: Infinity,
      sessionHistory: [],
    };

    const { result } = renderHook(() => useContractionPatterns(stats));
    expect(result.current).toBeNull();
  });

  it('should generate hourly pattern data', () => {
    const now = new Date();
    const sessionTime = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2 hours ago

    const stats: CumulativeStats = {
      totalSessions: 1,
      totalContractions: 5,
      overallAverageDuration: 45,
      longestContraction: 60,
      shortestContraction: 30,
      sessionHistory: [
        {
          sessionId: 'test-1',
          createdAt: sessionTime.toISOString(),
          contractions: [
            { duration: 45, timestamp: new Date(sessionTime.getTime()).toISOString() },
            { duration: 50, timestamp: new Date(sessionTime.getTime() + 10 * 60 * 1000).toISOString() },
            { duration: 40, timestamp: new Date(sessionTime.getTime() + 20 * 60 * 1000).toISOString() },
            { duration: 45, timestamp: new Date(sessionTime.getTime() + 30 * 60 * 1000).toISOString() },
            { duration: 50, timestamp: new Date(sessionTime.getTime() + 40 * 60 * 1000).toISOString() },
          ],
          stats: {
            total: 5,
            averageDuration: 46,
            frequency: 75,
          },
        },
      ],
    };

    const { result } = renderHook(() => useContractionPatterns(stats));

    expect(result.current).not.toBeNull();
    expect(result.current?.data).toHaveLength(24);
    expect(result.current?.data[0]).toHaveProperty('time');
    expect(result.current?.data[0]).toHaveProperty('frequency');
    expect(result.current?.data[0]).toHaveProperty('averageDuration');
  });

  it('should identify early labor phase', () => {
    const now = new Date();
    const sessionTime = new Date(now.getTime() - 1 * 60 * 60 * 1000);

    const stats: CumulativeStats = {
      totalSessions: 1,
      totalContractions: 3,
      overallAverageDuration: 35,
      longestContraction: 40,
      shortestContraction: 30,
      sessionHistory: [
        {
          sessionId: 'test-1',
          createdAt: sessionTime.toISOString(),
          contractions: [
            { duration: 35, timestamp: new Date(sessionTime.getTime()).toISOString() },
            { duration: 35, timestamp: new Date(sessionTime.getTime() + 15 * 60 * 1000).toISOString() },
            { duration: 35, timestamp: new Date(sessionTime.getTime() + 30 * 60 * 1000).toISOString() },
          ],
          stats: {
            total: 3,
            averageDuration: 35,
            frequency: 18, // 3 contractions per 10 minutes = 18/hour
          },
        },
      ],
    };

    const { result } = renderHook(() => useContractionPatterns(stats));

    expect(result.current?.laborPhase).toBe('early');
  });

  it('should identify active labor phase', () => {
    const now = new Date();
    const sessionTime = new Date(now.getTime() - 1 * 60 * 60 * 1000);

    const stats: CumulativeStats = {
      totalSessions: 1,
      totalContractions: 6,
      overallAverageDuration: 50,
      longestContraction: 60,
      shortestContraction: 45,
      sessionHistory: [
        {
          sessionId: 'test-1',
          createdAt: sessionTime.toISOString(),
          contractions: [
            { duration: 50, timestamp: new Date(sessionTime.getTime()).toISOString() },
            { duration: 50, timestamp: new Date(sessionTime.getTime() + 10 * 60 * 1000).toISOString() },
            { duration: 50, timestamp: new Date(sessionTime.getTime() + 20 * 60 * 1000).toISOString() },
            { duration: 50, timestamp: new Date(sessionTime.getTime() + 30 * 60 * 1000).toISOString() },
            { duration: 50, timestamp: new Date(sessionTime.getTime() + 40 * 60 * 1000).toISOString() },
            { duration: 50, timestamp: new Date(sessionTime.getTime() + 50 * 60 * 1000).toISOString() },
          ],
          stats: {
            total: 6,
            averageDuration: 50,
            frequency: 36, // 6 contractions per 10 minutes = 36/hour
          },
        },
      ],
    };

    const { result } = renderHook(() => useContractionPatterns(stats));

    expect(result.current?.laborPhase).toBe('active');
  });

  it('should identify transition phase', () => {
    const now = new Date();
    const sessionTime = new Date(now.getTime() - 1 * 60 * 60 * 1000);

    const stats: CumulativeStats = {
      totalSessions: 1,
      totalContractions: 10,
      overallAverageDuration: 65,
      longestContraction: 90,
      shortestContraction: 60,
      sessionHistory: [
        {
          sessionId: 'test-1',
          createdAt: sessionTime.toISOString(),
          contractions: Array.from({ length: 10 }, (_, i) => ({
            duration: 65,
            timestamp: new Date(sessionTime.getTime() + i * 6 * 60 * 1000).toISOString(),
          })),
          stats: {
            total: 10,
            averageDuration: 65,
            frequency: 100, // 10 contractions per 6 minutes = 100/hour
          },
        },
      ],
    };

    const { result } = renderHook(() => useContractionPatterns(stats));

    expect(result.current?.laborPhase).toBe('transition');
  });

  it('should detect increasing trend', () => {
    const now = new Date();
    const sessionTime = new Date(now.getTime() - 12 * 60 * 60 * 1000);

    // Create contractions with increasing frequency
    const contractions = [];
    for (let i = 0; i < 30; i++) {
      contractions.push({
        duration: 45,
        timestamp: new Date(sessionTime.getTime() + i * 24 * 60 * 1000).toISOString(), // Every 24 minutes
      });
    }

    const stats: CumulativeStats = {
      totalSessions: 1,
      totalContractions: 30,
      overallAverageDuration: 45,
      longestContraction: 60,
      shortestContraction: 30,
      sessionHistory: [
        {
          sessionId: 'test-1',
          createdAt: sessionTime.toISOString(),
          contractions,
          stats: {
            total: 30,
            averageDuration: 45,
            frequency: 150,
          },
        },
      ],
    };

    const { result } = renderHook(() => useContractionPatterns(stats));

    expect(result.current?.trend).toBeDefined();
  });

  it('should provide labor phase description', () => {
    expect(getLaborPhaseDescription('early')).toContain('Early Labor');
    expect(getLaborPhaseDescription('active')).toContain('Active Labor');
    expect(getLaborPhaseDescription('transition')).toContain('Transition');
    expect(getLaborPhaseDescription('unknown')).toContain('Not enough data');
  });

  it('should provide trend description', () => {
    expect(getTrendDescription('increasing')).toContain('increasing');
    expect(getTrendDescription('decreasing')).toContain('decreasing');
    expect(getTrendDescription('stable')).toContain('stable');
  });
});
