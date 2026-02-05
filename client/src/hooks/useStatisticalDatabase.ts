import { useState, useCallback, useEffect } from 'react';

export interface SessionRecord {
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  contractions: Array<{
    duration: number;
    timestamp: string;
  }>;
  stats: {
    total: number;
    averageDuration: number;
    minDuration: number;
    maxDuration: number;
    frequency: number;
  };
}

export interface CumulativeStats {
  totalSessions: number;
  totalContractions: number;
  overallAverageDuration: number;
  overallFrequency: number;
  longestContraction: number;
  shortestContraction: number;
  sessionHistory: SessionRecord[];
}

const STATS_DB_KEY = 'contraction_stats_db';
const CURRENT_SESSION_KEY = 'current_session_id';

export function useStatisticalDatabase() {
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [cumulativeStats, setCumulativeStats] = useState<CumulativeStats | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize database from localStorage
  useEffect(() => {
    const storedSessionId = localStorage.getItem(CURRENT_SESSION_KEY);
    const storedStats = localStorage.getItem(STATS_DB_KEY);

    let sessionId = storedSessionId;
    if (!sessionId) {
      // Generate new session ID if none exists
      sessionId = generateSessionId();
      localStorage.setItem(CURRENT_SESSION_KEY, sessionId);
    }
    setCurrentSessionId(sessionId);

    if (storedStats) {
      try {
        const stats = JSON.parse(storedStats) as CumulativeStats;
        setCumulativeStats(stats);
      } catch (e) {
        console.error('Failed to parse stats database:', e);
        initializeDatabase();
      }
    } else {
      initializeDatabase();
    }

    setIsLoaded(true);
  }, []);

  const initializeDatabase = useCallback(() => {
    const newStats: CumulativeStats = {
      totalSessions: 0,
      totalContractions: 0,
      overallAverageDuration: 0,
      overallFrequency: 0,
      longestContraction: 0,
      shortestContraction: Infinity,
      sessionHistory: [],
    };
    setCumulativeStats(newStats);
    localStorage.setItem(STATS_DB_KEY, JSON.stringify(newStats));
  }, []);

  const recordSession = useCallback(
    (contractions: Array<{ duration: number; timestamp: string }>) => {
      if (!cumulativeStats || !currentSessionId) return;

      if (contractions.length === 0) return;

      const sessionStats = calculateSessionStats(contractions);
      const now = new Date().toISOString();

      const sessionRecord: SessionRecord = {
        sessionId: currentSessionId,
        createdAt: now,
        updatedAt: now,
        contractions,
        stats: sessionStats,
      };

      // Update cumulative stats
      const newStats = { ...cumulativeStats };
      newStats.totalSessions += 1;
      newStats.totalContractions += contractions.length;

      // Recalculate overall average
      const allContractions = [
        ...newStats.sessionHistory.flatMap(s => s.contractions),
        ...contractions,
      ];
      newStats.overallAverageDuration =
        allContractions.reduce((sum, c) => sum + c.duration, 0) / allContractions.length;

      // Update min/max
      newStats.longestContraction = Math.max(
        newStats.longestContraction,
        sessionStats.maxDuration
      );
      newStats.shortestContraction = Math.min(
        newStats.shortestContraction,
        sessionStats.minDuration
      );

      // Calculate overall frequency
      if (newStats.sessionHistory.length > 0) {
        const firstContraction = new Date(
          newStats.sessionHistory[0].contractions[0].timestamp
        ).getTime();
        const lastContraction = new Date(
          contractions[contractions.length - 1].timestamp
        ).getTime();
        const hours = (lastContraction - firstContraction) / (1000 * 60 * 60);
        if (hours > 0) {
          newStats.overallFrequency = newStats.totalContractions / hours;
        }
      }

      // Add session to history
      newStats.sessionHistory.push(sessionRecord);

      setCumulativeStats(newStats);
      localStorage.setItem(STATS_DB_KEY, JSON.stringify(newStats));
    },
    [cumulativeStats, currentSessionId]
  );

  const startNewSession = useCallback(() => {
    const newSessionId = generateSessionId();
    localStorage.setItem(CURRENT_SESSION_KEY, newSessionId);
    setCurrentSessionId(newSessionId);
    return newSessionId;
  }, []);

  const getSessionById = useCallback(
    (sessionId: string): SessionRecord | undefined => {
      return cumulativeStats?.sessionHistory.find(s => s.sessionId === sessionId);
    },
    [cumulativeStats]
  );

  const clearAllData = useCallback(() => {
    localStorage.removeItem(STATS_DB_KEY);
    localStorage.removeItem(CURRENT_SESSION_KEY);
    const newSessionId = generateSessionId();
    localStorage.setItem(CURRENT_SESSION_KEY, newSessionId);
    setCurrentSessionId(newSessionId);
    initializeDatabase();
  }, [initializeDatabase]);

  return {
    currentSessionId,
    cumulativeStats,
    recordSession,
    startNewSession,
    getSessionById,
    clearAllData,
    isLoaded,
  };
}

function generateSessionId(): string {
  return 'sess_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

function calculateSessionStats(contractions: Array<{ duration: number; timestamp: string }>) {
  const durations = contractions.map(c => c.duration);
  const total = durations.length;
  const average = durations.reduce((a, b) => a + b, 0) / total;
  const min = Math.min(...durations);
  const max = Math.max(...durations);

  let frequency = 0;
  if (contractions.length > 1) {
    const firstTime = new Date(contractions[0].timestamp).getTime();
    const lastTime = new Date(contractions[contractions.length - 1].timestamp).getTime();
    const hours = (lastTime - firstTime) / (1000 * 60 * 60);
    if (hours > 0) {
      frequency = total / hours;
    }
  }

  return {
    total,
    averageDuration: average,
    minDuration: min,
    maxDuration: max,
    frequency,
  };
}
