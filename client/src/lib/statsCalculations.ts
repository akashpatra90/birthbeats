import type { CumulativeStats, SessionRecord } from '../hooks/useStatisticalDatabase';

export interface RecentStats {
  totalContractions: number;
  averageDuration: number;
  frequency: number;
  timeRange: 'recent' | 'overall';
  oldestTimestamp?: string;
  newestTimestamp?: string;
}

/**
 * Calculate statistics for contractions in the past 1 hour.
 * Returns null if no contractions in the past hour.
 */
export function calculateRecentStats(
  cumulativeStats: CumulativeStats | null
): RecentStats | null {
  if (!cumulativeStats || cumulativeStats.sessionHistory.length === 0) {
    return null;
  }

  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;

  // Collect all contractions from all sessions
  const allContractions = cumulativeStats.sessionHistory.flatMap(session =>
    session.contractions.map(c => ({
      duration: c.duration,
      timestamp: c.timestamp,
      timestampMs: new Date(c.timestamp).getTime(),
    }))
  );

  // Filter contractions from the past hour
  const recentContractions = allContractions.filter(c => c.timestampMs >= oneHourAgo);

  if (recentContractions.length === 0) {
    return null;
  }

  // Calculate average duration
  const averageDuration =
    recentContractions.reduce((sum, c) => sum + c.duration, 0) / recentContractions.length;

  // Calculate frequency (contractions per hour)
  const oldestTimestamp = Math.min(...recentContractions.map(c => c.timestampMs));
  const newestTimestamp = Math.max(...recentContractions.map(c => c.timestampMs));
  const hours = (newestTimestamp - oldestTimestamp) / (1000 * 60 * 60);
  const frequency = hours > 0 ? recentContractions.length / hours : recentContractions.length;

  return {
    totalContractions: recentContractions.length,
    averageDuration,
    frequency,
    timeRange: 'recent',
    oldestTimestamp: new Date(oldestTimestamp).toISOString(),
    newestTimestamp: new Date(newestTimestamp).toISOString(),
  };
}

/**
 * Calculate overall statistics across all sessions.
 */
export function calculateOverallStats(
  cumulativeStats: CumulativeStats | null
): RecentStats | null {
  if (!cumulativeStats || cumulativeStats.totalContractions === 0) {
    return null;
  }

  return {
    totalContractions: cumulativeStats.totalContractions,
    averageDuration: cumulativeStats.overallAverageDuration,
    frequency: cumulativeStats.overallFrequency,
    timeRange: 'overall',
  };
}

/**
 * Compact version of cumulative stats for QR code sharing.
 * Strips out individual contraction records to reduce data size.
 */
export interface CompactStats {
  totalSessions: number;
  totalContractions: number;
  averageDuration: number;
  frequency: number;
  longestContraction: number;
  shortestContraction: number;
  exportedAt: string;
}

/**
 * Create a compact representation of cumulative stats suitable for QR codes.
 * Removes individual contraction records and session history.
 */
export function createCompactStats(cumulativeStats: CumulativeStats): CompactStats {
  return {
    totalSessions: cumulativeStats.totalSessions,
    totalContractions: cumulativeStats.totalContractions,
    averageDuration: cumulativeStats.overallAverageDuration,
    frequency: cumulativeStats.overallFrequency,
    longestContraction: cumulativeStats.longestContraction,
    shortestContraction: cumulativeStats.shortestContraction,
    exportedAt: new Date().toISOString(),
  };
}

/**
 * Restore compact stats to a minimal CumulativeStats object.
 * Session history will be empty since it's not included in compact format.
 */
export function restoreFromCompactStats(compact: CompactStats): CumulativeStats {
  return {
    totalSessions: compact.totalSessions,
    totalContractions: compact.totalContractions,
    overallAverageDuration: compact.averageDuration,
    overallFrequency: compact.frequency,
    longestContraction: compact.longestContraction,
    shortestContraction: compact.shortestContraction,
    sessionHistory: [],
  };
}
