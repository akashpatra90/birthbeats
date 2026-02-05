import { useState, useEffect, useCallback } from 'react';

export interface Contraction {
  id: string;
  startTime: number;
  duration: number; // in seconds
  timestamp: string; // ISO string for display
}

const STORAGE_KEY = 'contraction_history';

export function useContractionHistory() {
  const [contractions, setContractions] = useState<Contraction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setContractions(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse contraction history:', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever contractions change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(contractions));
    }
  }, [contractions, isLoaded]);

  const addContraction = useCallback((duration: number) => {
    const newContraction: Contraction = {
      id: `${Date.now()}-${Math.random()}`,
      startTime: Date.now(),
      duration,
      timestamp: new Date().toLocaleString(),
    };
    setContractions(prev => [newContraction, ...prev]);
    return newContraction;
  }, []);

  const removeContraction = useCallback((id: string) => {
    setContractions(prev => prev.filter(c => c.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setContractions([]);
  }, []);

  const getStats = useCallback(() => {
    if (contractions.length === 0) {
      return {
        total: 0,
        average: 0,
        lastContraction: null,
        frequency: 0,
      };
    }

    const total = contractions.length;
    const average = Math.round(
      contractions.reduce((sum, c) => sum + c.duration, 0) / total
    );

    const lastContraction = contractions[0];
    
    // Calculate frequency (contractions per hour)
    let frequency = 0;
    if (contractions.length > 1) {
      const timeSpan = contractions[0].startTime - contractions[contractions.length - 1].startTime;
      const hours = timeSpan / (1000 * 60 * 60);
      if (hours > 0) {
        frequency = Math.round(total / hours);
      }
    }

    return {
      total,
      average,
      lastContraction,
      frequency,
    };
  }, [contractions]);

  return {
    contractions,
    addContraction,
    removeContraction,
    clearHistory,
    getStats,
    isLoaded,
  };
}
