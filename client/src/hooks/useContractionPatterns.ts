import { useMemo } from 'react';
import type { CumulativeStats } from './useStatisticalDatabase';

export interface PatternDataPoint {
  time: string;
  frequency: number;
  averageDuration: number;
  count: number;
}

export interface PatternAnalysis {
  data: PatternDataPoint[];
  trend: 'increasing' | 'decreasing' | 'stable';
  laborPhase: 'early' | 'active' | 'transition' | 'unknown';
}

/**
 * Hook for analyzing contraction patterns and generating chart data
 * Follows medical guidelines for labor stage identification
 */
export function useContractionPatterns(stats: CumulativeStats | null) {
  const patternAnalysis = useMemo(() => {
    if (!stats || stats.sessionHistory.length === 0) {
      return null;
    }

    // Get all contractions from all sessions
    const allContractions = stats.sessionHistory.flatMap(session =>
      session.contractions.map(c => ({
        ...c,
        sessionId: session.sessionId,
      }))
    );

    if (allContractions.length === 0) {
      return null;
    }

    // Sort by timestamp
    allContractions.sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    // Generate hourly data points for the last 24 hours
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const hourlyData: PatternDataPoint[] = [];

    for (let i = 0; i < 24; i++) {
      const hourStart = new Date(twentyFourHoursAgo.getTime() + i * 60 * 60 * 1000);
      const hourEnd = new Date(hourStart.getTime() + 60 * 60 * 1000);

      const hourContractions = allContractions.filter(c => {
        const cTime = new Date(c.timestamp).getTime();
        return cTime >= hourStart.getTime() && cTime < hourEnd.getTime();
      });

      const count = hourContractions.length;
      const frequency = count > 0 ? count : 0;
      const averageDuration =
        count > 0
          ? hourContractions.reduce((sum, c) => sum + c.duration, 0) / count
          : 0;

      hourlyData.push({
        time: hourStart.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        frequency,
        averageDuration: Math.round(averageDuration * 10) / 10,
        count,
      });
    }

    // Analyze trend
    const recentHours = hourlyData.slice(-6); // Last 6 hours
    const recentFrequency = recentHours.map(d => d.frequency);
    const avgRecentFrequency = recentFrequency.reduce((a, b) => a + b, 0) / recentFrequency.length;

    const olderHours = hourlyData.slice(-12, -6); // 6-12 hours ago
    const olderFrequency = olderHours.map(d => d.frequency);
    const avgOlderFrequency = olderFrequency.reduce((a, b) => a + b, 0) / olderFrequency.length;

    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (avgRecentFrequency > avgOlderFrequency * 1.2) {
      trend = 'increasing';
    } else if (avgRecentFrequency < avgOlderFrequency * 0.8) {
      trend = 'decreasing';
    }

    // Determine labor phase based on medical guidelines
    // Early labor: 3-5 contractions per 10 minutes, 30-45 seconds
    // Active labor: 5-8 contractions per 10 minutes, 45-60 seconds
    // Transition: 8+ contractions per 10 minutes, 60+ seconds
    const currentFrequency = stats.sessionHistory[stats.sessionHistory.length - 1]?.stats?.frequency || 0;
    const avgDuration = stats.overallAverageDuration;

    let laborPhase: 'early' | 'active' | 'transition' | 'unknown' = 'unknown';

    if (currentFrequency > 0) {
      if (currentFrequency >= 48 && avgDuration >= 60) {
        laborPhase = 'transition';
      } else if (currentFrequency >= 30 && avgDuration >= 45) {
        laborPhase = 'active';
      } else if (currentFrequency >= 18 && avgDuration >= 30) {
        laborPhase = 'early';
      }
    }

    return {
      data: hourlyData,
      trend,
      laborPhase,
    } as PatternAnalysis;
  }, [stats]);

  return patternAnalysis;
}

/**
 * Get labor phase description
 */
export function getLaborPhaseDescription(phase: string): string {
  const descriptions: Record<string, string> = {
    early: 'Early Labor - Contractions are becoming regular',
    active: 'Active Labor - Contractions are strong and frequent',
    transition: 'Transition Phase - Peak of labor intensity',
    unknown: 'Not enough data to determine labor phase',
  };
  return descriptions[phase] || 'Unknown phase';
}

/**
 * Get trend description
 */
export function getTrendDescription(trend: string): string {
  const descriptions: Record<string, string> = {
    increasing: 'Contractions are increasing in frequency',
    decreasing: 'Contractions are decreasing in frequency',
    stable: 'Contractions are stable',
  };
  return descriptions[trend] || 'Unknown trend';
}
