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
 * Calculate statistics for contractions within 1 hour before the most recent timestamp.
 * Returns null if no contractions exist or if all contractions are within the same minute.
 */
export function calculateRecentStats(
  cumulativeStats: CumulativeStats | null
): RecentStats | null {
  if (!cumulativeStats || cumulativeStats.sessionHistory.length === 0) {
    return null;
  }

  // Collect all contractions from all sessions
  const allContractions = cumulativeStats.sessionHistory.flatMap(session =>
    session.contractions.map(c => ({
      duration: c.duration,
      timestamp: c.timestamp,
      timestampMs: new Date(c.timestamp).getTime(),
    }))
  );

  if (allContractions.length === 0) {
    return null;
  }

  // Find the most recent timestamp
  const mostRecentTimestamp = Math.max(...allContractions.map(c => c.timestampMs));
  const oneHourBeforeMostRecent = mostRecentTimestamp - 60 * 60 * 1000;

  // Filter contractions within 1 hour before the most recent timestamp
  const recentContractions = allContractions.filter(
    c => c.timestampMs >= oneHourBeforeMostRecent && c.timestampMs <= mostRecentTimestamp
  );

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
  
  // If all contractions are within a very short time (< 1 minute), use 1 hour as the period
  const frequency = hours > 1/60 ? recentContractions.length / hours : recentContractions.length;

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
 * Calculate overall statistics only for the time period where entries were recorded (±10 mins).
 * This provides a more accurate frequency calculation than spreading across all time.
 */
export function calculateOverallStats(
  cumulativeStats: CumulativeStats | null
): RecentStats | null {
  if (!cumulativeStats || cumulativeStats.totalContractions === 0) {
    return null;
  }

  // Collect all contractions from all sessions
  const allContractions = cumulativeStats.sessionHistory.flatMap(session =>
    session.contractions.map(c => ({
      duration: c.duration,
      timestamp: c.timestamp,
      timestampMs: new Date(c.timestamp).getTime(),
    }))
  );

  if (allContractions.length === 0) {
    return null;
  }

  // Find the actual time range of recorded contractions
  const oldestTimestamp = Math.min(...allContractions.map(c => c.timestampMs));
  const newestTimestamp = Math.max(...allContractions.map(c => c.timestampMs));

  // Add ±10 minutes buffer to the time range
  const bufferMs = 10 * 60 * 1000;
  const adjustedOldest = oldestTimestamp - bufferMs;
  const adjustedNewest = newestTimestamp + bufferMs;

  // Calculate frequency based on the actual recording period
  const hours = (adjustedNewest - adjustedOldest) / (1000 * 60 * 60);
  const frequency = hours > 0 ? allContractions.length / hours : allContractions.length;

  // Calculate average duration
  const averageDuration =
    allContractions.reduce((sum, c) => sum + c.duration, 0) / allContractions.length;

  return {
    totalContractions: allContractions.length,
    averageDuration,
    frequency,
    timeRange: 'overall',
    oldestTimestamp: new Date(oldestTimestamp).toISOString(),
    newestTimestamp: new Date(newestTimestamp).toISOString(),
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
