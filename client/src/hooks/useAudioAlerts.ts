import { useState, useCallback, useEffect } from 'react';
import { Contraction } from './useContractionHistory';

export interface AlertSettings {
  enabled: boolean;
  durationThreshold: number; // seconds - alert when contraction reaches this duration
  frequencyThreshold: number; // contractions per hour - alert when frequency reaches this
  volume: number; // 0-1
}

// Medical findings suggest:
// - Early labor: 3-5 minute contractions, 5-8 per hour
// - Active labor: 4-6 minute contractions, 8-12 per hour
// - Transition: 6-8 minute contractions, 12+ per hour

export const DEFAULT_ALERT_SETTINGS: AlertSettings = {
  enabled: true,
  durationThreshold: 60, // 1 minute - alert for active labor contractions
  frequencyThreshold: 8, // 8 per hour - active labor threshold
  volume: 0.7,
};

export function useAudioAlerts() {
  const [settings, setSettings] = useState<AlertSettings>(DEFAULT_ALERT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load settings from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('alert_settings');
    if (stored) {
      try {
        setSettings(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse alert settings:', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save settings to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('alert_settings', JSON.stringify(settings));
    }
  }, [settings, isLoaded]);

  const playAlert = useCallback((type: 'duration' | 'frequency') => {
    if (!settings.enabled) return;

    try {
      // Create audio context
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = audioContext.currentTime;

      if (type === 'duration') {
        // Duration alert: 3 ascending beeps
        for (let i = 0; i < 3; i++) {
          const osc = audioContext.createOscillator();
          const gain = audioContext.createGain();

          osc.connect(gain);
          gain.connect(audioContext.destination);

          osc.frequency.value = 800 + i * 200; // 800Hz, 1000Hz, 1200Hz
          gain.gain.setValueAtTime(settings.volume, now + i * 0.15);
          gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.15 + 0.1);

          osc.start(now + i * 0.15);
          osc.stop(now + i * 0.15 + 0.1);
        }
      } else if (type === 'frequency') {
        // Frequency alert: 2 lower beeps
        for (let i = 0; i < 2; i++) {
          const osc = audioContext.createOscillator();
          const gain = audioContext.createGain();

          osc.connect(gain);
          gain.connect(audioContext.destination);

          osc.frequency.value = 600; // Lower frequency
          gain.gain.setValueAtTime(settings.volume, now + i * 0.2);
          gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.2 + 0.15);

          osc.start(now + i * 0.2);
          osc.stop(now + i * 0.2 + 0.15);
        }
      }
    } catch (e) {
      console.error('Failed to play audio alert:', e);
    }
  }, [settings.enabled, settings.volume]);

  const checkAlerts = useCallback(
    (contractions: Contraction[], lastContraction: Contraction | null) => {
      if (!settings.enabled || !lastContraction) return;

      // Check duration threshold
      if (lastContraction.duration >= settings.durationThreshold) {
        playAlert('duration');
      }

      // Check frequency threshold
      if (contractions.length > 1) {
        const timeSpan = contractions[0].startTime - contractions[contractions.length - 1].startTime;
        const hours = timeSpan / (1000 * 60 * 60);
        if (hours > 0) {
          const frequency = contractions.length / hours;
          if (frequency >= settings.frequencyThreshold) {
            playAlert('frequency');
          }
        }
      }
    },
    [settings.enabled, settings.durationThreshold, settings.frequencyThreshold, playAlert]
  );

  const updateSettings = useCallback((newSettings: Partial<AlertSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  return {
    settings,
    updateSettings,
    playAlert,
    checkAlerts,
    isLoaded,
  };
}
