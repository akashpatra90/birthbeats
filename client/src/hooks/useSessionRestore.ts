import { useState, useCallback, useEffect } from 'react';
import LZString from 'lz-string';
import QRCode from 'qrcode';
import type { CumulativeStats } from './useStatisticalDatabase';
import { createCompactStats, restoreFromCompactStats, type CompactStats } from '../lib/statsCalculations';

export interface ShareableSessionData {
  version: number;
  exportedAt: string;
  cumulativeStats: CumulativeStats;
}

export interface CompactSessionData {
  version: number;
  compact: true;
  stats: CompactStats;
}

/**
 * Compress session data using LZ-string for URL-safe encoding.
 */
function compressData(data: ShareableSessionData | CompactSessionData): string {
  try {
    const json = JSON.stringify(data);
    const compressed = LZString.compressToEncodedURIComponent(json);
    return compressed;
  } catch (e) {
    console.error('Failed to compress data:', e);
    throw new Error('Failed to compress session data');
  }
}

/**
 * Decompress data from LZ-string URI component encoding.
 */
function decompressData(encoded: string): ShareableSessionData {
  try {
    const decompressed = LZString.decompressFromEncodedURIComponent(encoded);
    if (!decompressed) {
      throw new Error('Decompression returned null');
    }

    const parsed = JSON.parse(decompressed) as ShareableSessionData | CompactSessionData;

    // If it's compact format, expand it to full format
    if ('compact' in parsed && parsed.compact) {
      return {
        version: parsed.version,
        exportedAt: parsed.stats.exportedAt,
        cumulativeStats: restoreFromCompactStats(parsed.stats),
      };
    }

    return parsed as ShareableSessionData;
  } catch (e) {
    console.error('Failed to decompress data:', e);
    throw new Error('Failed to decompress session data');
  }
}

/**
 * Hook for managing cross-device session restoration.
 * Supports two data formats:
 * - Compact (for QR codes): Summary stats only, no session history
 * - Full (for links): Complete data including all contractions
 */
export function useSessionRestore() {
  const [restoreData, setRestoreData] = useState<ShareableSessionData | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  // Check if there's restore data in URL on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const encodedData = params.get('restore');

      if (encodedData) {
        const decompressed = decompressData(encodedData);
        setRestoreData(decompressed);
      }
    } catch (e) {
      console.error('Failed to parse restore data from URL:', e);
      setRestoreError('Invalid restore link. The data may be corrupted or expired.');
    } finally {
      setIsLoaded(true);
    }
  }, []);

  /**
   * Create a restorable session URL with full data (for copy/paste links).
   */
  const createRestorableSession = useCallback(
    (cumulativeStats: CumulativeStats): string => {
      const sessionData: ShareableSessionData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        cumulativeStats,
      };

      try {
        const compressed = compressData(sessionData);
        const baseUrl = window.location.origin;
        return `${baseUrl}?restore=${compressed}`;
      } catch (e) {
        console.error('Failed to create restorable session:', e);
        throw new Error('Failed to create shareable link');
      }
    },
    []
  );

  /**
   * Create a compact restorable session URL (for QR codes).
   * Strips out session history to reduce data size.
   */
  const createCompactRestorableSession = useCallback(
    (cumulativeStats: CumulativeStats): string => {
      const compactData: CompactSessionData = {
        version: 1,
        compact: true,
        stats: createCompactStats(cumulativeStats),
      };

      try {
        const compressed = compressData(compactData);
        const baseUrl = window.location.origin;
        return `${baseUrl}?restore=${compressed}`;
      } catch (e) {
        console.error('Failed to create compact restorable session:', e);
        throw new Error('Failed to create shareable QR code');
      }
    },
    []
  );

  /**
   * Generate a QR code as a data URL (base64 PNG) entirely client-side.
   * Uses compact data format to ensure QR code is scannable.
   */
  const generateRestoreQRCode = useCallback(
    async (cumulativeStats: CumulativeStats): Promise<string> => {
      try {
        // Use compact format for QR code
        const compactUrl = createCompactRestorableSession(cumulativeStats);
        
        const dataUrl = await QRCode.toDataURL(compactUrl, {
          width: 300,
          margin: 2,
          errorCorrectionLevel: 'L', // Low error correction = more data capacity
          color: {
            dark: '#1a1a2e',
            light: '#ffffff',
          },
        });
        return dataUrl;
      } catch (e) {
        console.error('Failed to generate QR code:', e);
        throw new Error('Failed to generate QR code. The session data may be too large.');
      }
    },
    [createCompactRestorableSession]
  );

  /**
   * Generate a restore URL (identity function for backwards compatibility).
   */
  const generateRestoreUrl = useCallback((token: string): string => {
    return token;
  }, []);

  /**
   * Get the restore data if available.
   */
  const getRestoreData = useCallback((): ShareableSessionData | null => {
    return restoreData;
  }, [restoreData]);

  /**
   * Clear the restore data (after successful restoration).
   */
  const clearRestoreData = useCallback(() => {
    setRestoreData(null);
    window.history.replaceState({}, document.title, window.location.pathname);
  }, []);

  return {
    restoreData,
    isLoaded,
    restoreError,
    createRestorableSession,
    generateRestoreUrl,
    generateRestoreQRCode,
    getRestoreData,
    clearRestoreData,
  };
}
