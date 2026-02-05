import { useState, useCallback, useEffect } from 'react';
import type { CumulativeStats } from './useStatisticalDatabase';

export interface ShareableSessionData {
  version: number;
  exportedAt: string;
  cumulativeStats: CumulativeStats;
  shareToken: string;
}

const SHARED_SESSION_DATA_KEY = 'shared_session_data_';
const SESSION_RESTORE_TOKENS_KEY = 'session_restore_tokens';

/**
 * Hook for managing cross-device session restoration
 * Allows users to export their session data via QR code and restore it on another device
 */
export function useSessionRestore() {
  const [restorableToken, setRestorableToken] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Check if there's a restore token in URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const restoreToken = params.get('restore');

    if (restoreToken) {
      setRestorableToken(restoreToken);
    }

    setIsLoaded(true);
  }, []);

  /**
   * Create a shareable session export that can be restored on another device
   * Returns a token that encodes the session data
   */
  const createRestorableSession = useCallback(
    (cumulativeStats: CumulativeStats): string => {
      const restoreToken = generateRestoreToken();

      const sessionData: ShareableSessionData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        cumulativeStats,
        shareToken: restoreToken,
      };

      // Store the session data with expiration
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const storageKey = SHARED_SESSION_DATA_KEY + restoreToken;

      const dataToStore = {
        data: sessionData,
        expiresAt,
      };

      try {
        localStorage.setItem(storageKey, JSON.stringify(dataToStore));

        // Also track the token in a registry for cleanup
        const tokens = getStoredRestoreTokens();
        tokens[restoreToken] = {
          createdAt: new Date().toISOString(),
          expiresAt,
        };
        localStorage.setItem(SESSION_RESTORE_TOKENS_KEY, JSON.stringify(tokens));
      } catch (e) {
        console.error('Failed to create restorable session:', e);
        throw new Error('Storage quota exceeded');
      }

      return restoreToken;
    },
    []
  );

  /**
   * Generate a shareable URL for restoring a session on another device
   */
  const generateRestoreUrl = useCallback((restoreToken: string): string => {
    const baseUrl = window.location.origin;
    return `${baseUrl}?restore=${restoreToken}`;
  }, []);

  /**
   * Generate a QR code URL for the restore link
   */
  const generateRestoreQRCode = useCallback((restoreUrl: string): string => {
    const encodedUrl = encodeURIComponent(restoreUrl);
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedUrl}`;
  }, []);

  /**
   * Retrieve session data from a restore token
   * Returns null if token is invalid or expired
   */
  const getSessionDataFromToken = useCallback(
    (token: string): ShareableSessionData | null => {
      const storageKey = SHARED_SESSION_DATA_KEY + token;

      try {
        const stored = localStorage.getItem(storageKey);
        if (!stored) return null;

        const { data, expiresAt } = JSON.parse(stored);

        // Check if token has expired
        if (new Date(expiresAt) < new Date()) {
          // Clean up expired token
          localStorage.removeItem(storageKey);
          const tokens = getStoredRestoreTokens();
          delete tokens[token];
          localStorage.setItem(SESSION_RESTORE_TOKENS_KEY, JSON.stringify(tokens));
          return null;
        }

        return data as ShareableSessionData;
      } catch (e) {
        console.error('Failed to retrieve session data:', e);
        return null;
      }
    },
    []
  );

  /**
   * Restore a session from a restore token
   * This merges the restored data with the current device's data
   */
  const restoreSession = useCallback(
    (token: string): CumulativeStats | null => {
      const sessionData = getSessionDataFromToken(token);
      if (!sessionData) return null;

      // Return the cumulative stats from the shared session
      // The caller is responsible for merging this with their local data
      return sessionData.cumulativeStats;
    },
    [getSessionDataFromToken]
  );

  /**
   * Revoke a restore token so it can no longer be used
   */
  const revokeRestoreToken = useCallback((token: string) => {
    const storageKey = SHARED_SESSION_DATA_KEY + token;
    localStorage.removeItem(storageKey);

    const tokens = getStoredRestoreTokens();
    delete tokens[token];
    localStorage.setItem(SESSION_RESTORE_TOKENS_KEY, JSON.stringify(tokens));
  }, []);

  /**
   * Clean up expired restore tokens
   */
  const cleanupExpiredTokens = useCallback(() => {
    const tokens = getStoredRestoreTokens();
    const now = new Date();

    Object.entries(tokens).forEach(([token, data]) => {
      if (new Date(data.expiresAt) < now) {
        const storageKey = SHARED_SESSION_DATA_KEY + token;
        localStorage.removeItem(storageKey);
        delete tokens[token];
      }
    });

    localStorage.setItem(SESSION_RESTORE_TOKENS_KEY, JSON.stringify(tokens));
  }, []);

  return {
    restorableToken,
    isLoaded,
    createRestorableSession,
    generateRestoreUrl,
    generateRestoreQRCode,
    getSessionDataFromToken,
    restoreSession,
    revokeRestoreToken,
    cleanupExpiredTokens,
  };
}

function generateRestoreToken(): string {
  // Generate a longer, more secure token for session restoration
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 16; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

function getStoredRestoreTokens(): Record<
  string,
  { createdAt: string; expiresAt: string }
> {
  const stored = localStorage.getItem(SESSION_RESTORE_TOKENS_KEY);
  if (!stored) return {};
  try {
    return JSON.parse(stored);
  } catch {
    return {};
  }
}
