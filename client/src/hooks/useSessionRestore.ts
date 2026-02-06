import { useState, useCallback, useEffect } from 'react';
import type { CumulativeStats } from './useStatisticalDatabase';

export interface ShareableSessionData {
  version: number;
  exportedAt: string;
  cumulativeStats: CumulativeStats;
}

/**
 * Compress data using simple base64 encoding
 * For production, consider using LZ-string or similar compression library
 */
function compressData(data: ShareableSessionData): string {
  try {
    const json = JSON.stringify(data);
    // Encode to base64
    const encoded = btoa(json);
    return encoded;
  } catch (e) {
    console.error('Failed to compress data:', e);
    throw new Error('Failed to compress session data');
  }
}

/**
 * Decompress data from base64
 */
function decompressData(encoded: string): ShareableSessionData {
  try {
    const json = atob(encoded);
    const data = JSON.parse(json);
    return data as ShareableSessionData;
  } catch (e) {
    console.error('Failed to decompress data:', e);
    throw new Error('Failed to decompress session data');
  }
}

/**
 * Hook for managing cross-device session restoration
 * Encodes session data directly in the URL so it can be restored on any device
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
   * Create a shareable session export that can be restored on another device
   * Returns the full URL with encoded data
   */
  const createRestorableSession = useCallback(
    (cumulativeStats: CumulativeStats): string => {
      const sessionData: ShareableSessionData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        cumulativeStats,
      };

      try {
        const encoded = compressData(sessionData);
        const baseUrl = window.location.origin;
        const restoreUrl = `${baseUrl}?restore=${encoded}`;
        return restoreUrl;
      } catch (e) {
        console.error('Failed to create restorable session:', e);
        throw new Error('Failed to create shareable link');
      }
    },
    []
  );

  /**
   * Generate a QR code URL for the restore link
   */
  const generateRestoreQRCode = useCallback((restoreUrl: string): string => {
    const encodedUrl = encodeURIComponent(restoreUrl);
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedUrl}`;
  }, []);

  /**
   * Generate a restore URL (for backwards compatibility)
   */
  const generateRestoreUrl = useCallback((token: string): string => {
    // In the new implementation, token is already the full URL
    return token;
  }, []);

  /**
   * Get the restore data if available
   */
  const getRestoreData = useCallback((): ShareableSessionData | null => {
    return restoreData;
  }, [restoreData]);

  /**
   * Clear the restore data (after successful restoration)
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
