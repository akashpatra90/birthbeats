import { useState, useCallback, useEffect } from 'react';

export interface ShareableSession {
  sessionId: string;
  shareToken: string;
  shareUrl: string;
  qrCodeUrl: string;
  createdAt: string;
  expiresAt: string;
}

const SHARE_TOKENS_KEY = 'session_share_tokens';

export function useSessionSharing() {
  const [shareableSession, setShareableSession] = useState<ShareableSession | null>(null);

  // Generate QR code URL using a public QR code service
  const generateQRCode = useCallback((url: string): string => {
    // Using qr-server.com which is free and doesn't require API keys
    const encodedUrl = encodeURIComponent(url);
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedUrl}`;
  }, []);

  const createShareableLink = useCallback((sessionId: string): ShareableSession => {
    // Generate a share token (shorter than session ID for easier sharing)
    const shareToken = generateShareToken();

    // Get current domain
    const baseUrl = window.location.origin;
    const shareUrl = `${baseUrl}?share=${shareToken}`;

    // Generate QR code
    const qrCodeUrl = generateQRCode(shareUrl);

    // Set expiration to 24 hours from now
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const shareable: ShareableSession = {
      sessionId,
      shareToken,
      shareUrl,
      qrCodeUrl,
      createdAt: new Date().toISOString(),
      expiresAt,
    };

    // Store share token mapping
    const tokens = getStoredTokens();
    tokens[shareToken] = {
      sessionId,
      createdAt: shareable.createdAt,
      expiresAt,
    };
    localStorage.setItem(SHARE_TOKENS_KEY, JSON.stringify(tokens));

    setShareableSession(shareable);
    return shareable;
  }, [generateQRCode]);

  const getSessionIdFromToken = useCallback((shareToken: string): string | null => {
    const tokens = getStoredTokens();
    const tokenData = tokens[shareToken];

    if (!tokenData) return null;

    // Check if token has expired
    if (new Date(tokenData.expiresAt) < new Date()) {
      delete tokens[shareToken];
      localStorage.setItem(SHARE_TOKENS_KEY, JSON.stringify(tokens));
      return null;
    }

    return tokenData.sessionId;
  }, []);

  const copyToClipboard = useCallback((text: string): Promise<boolean> => {
    if (navigator.clipboard) {
      return navigator.clipboard
        .writeText(text)
        .then(() => true)
        .catch(() => false);
    }
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return Promise.resolve(true);
    } catch {
      document.body.removeChild(textArea);
      return Promise.resolve(false);
    }
  }, []);

  const revokeShareLink = useCallback((shareToken: string) => {
    const tokens = getStoredTokens();
    delete tokens[shareToken];
    localStorage.setItem(SHARE_TOKENS_KEY, JSON.stringify(tokens));
    setShareableSession(null);
  }, []);

  return {
    shareableSession,
    createShareableLink,
    getSessionIdFromToken,
    copyToClipboard,
    revokeShareLink,
  };
}

function generateShareToken(): string {
  // Generate a shorter, more readable token
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let token = '';
  for (let i = 0; i < 8; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

function getStoredTokens(): Record<
  string,
  { sessionId: string; createdAt: string; expiresAt: string }
> {
  const stored = localStorage.getItem(SHARE_TOKENS_KEY);
  if (!stored) return {};
  try {
    return JSON.parse(stored);
  } catch {
    return {};
  }
}
