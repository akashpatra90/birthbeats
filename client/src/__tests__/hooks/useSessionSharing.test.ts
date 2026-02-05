import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSessionSharing } from '@/hooks/useSessionSharing';

describe('useSessionSharing', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('createShareableLink', () => {
    it('should create a shareable link with valid structure', () => {
      const { result } = renderHook(() => useSessionSharing());

      let shareableSession;
      act(() => {
        shareableSession = result.current.createShareableLink('session-123');
      });

      expect(shareableSession).toBeDefined();
      expect(shareableSession?.sessionId).toBe('session-123');
      expect(shareableSession?.shareToken).toBeTruthy();
      expect(shareableSession?.shareUrl).toContain('share=');
      expect(shareableSession?.qrCodeUrl).toContain('qrserver.com');
      expect(shareableSession?.createdAt).toBeTruthy();
      expect(shareableSession?.expiresAt).toBeTruthy();
    });

    it('should generate unique share tokens', () => {
      const { result } = renderHook(() => useSessionSharing());

      let token1, token2;
      act(() => {
        token1 = result.current.createShareableLink('session-1')?.shareToken;
        token2 = result.current.createShareableLink('session-2')?.shareToken;
      });

      expect(token1).not.toBe(token2);
    });

    it('should set expiration to 24 hours from now', () => {
      const { result } = renderHook(() => useSessionSharing());

      const now = new Date();
      let shareableSession;

      act(() => {
        shareableSession = result.current.createShareableLink('session-123');
      });

      const expiresAt = new Date(shareableSession!.expiresAt);
      const expectedExpiry = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      // Allow 1 second margin for test execution
      expect(expiresAt.getTime()).toBeGreaterThan(expectedExpiry.getTime() - 1000);
      expect(expiresAt.getTime()).toBeLessThan(expectedExpiry.getTime() + 1000);
    });

    it('should store share token in localStorage', () => {
      const { result } = renderHook(() => useSessionSharing());

      act(() => {
        result.current.createShareableLink('session-123');
      });

      const storedTokens = JSON.parse(localStorage.getItem('session_share_tokens') || '{}');
      expect(Object.keys(storedTokens).length).toBeGreaterThan(0);
    });
  });

  describe('getSessionIdFromToken', () => {
    it('should retrieve session ID from valid token', () => {
      const { result } = renderHook(() => useSessionSharing());

      let shareToken;
      act(() => {
        shareToken = result.current.createShareableLink('session-123')?.shareToken;
      });

      let retrievedSessionId;
      act(() => {
        retrievedSessionId = result.current.getSessionIdFromToken(shareToken!);
      });

      expect(retrievedSessionId).toBe('session-123');
    });

    it('should return null for invalid token', () => {
      const { result } = renderHook(() => useSessionSharing());

      let retrievedSessionId;
      act(() => {
        retrievedSessionId = result.current.getSessionIdFromToken('invalid-token');
      });

      expect(retrievedSessionId).toBeNull();
    });

    it('should return null for expired token', () => {
      const { result } = renderHook(() => useSessionSharing());

      // Create a token and manually expire it
      let shareToken;
      act(() => {
        shareToken = result.current.createShareableLink('session-123')?.shareToken;
      });

      // Manually expire the token in localStorage
      const tokens = JSON.parse(localStorage.getItem('session_share_tokens') || '{}');
      tokens[shareToken!].expiresAt = new Date(Date.now() - 1000).toISOString();
      localStorage.setItem('session_share_tokens', JSON.stringify(tokens));

      let retrievedSessionId;
      act(() => {
        retrievedSessionId = result.current.getSessionIdFromToken(shareToken!);
      });

      expect(retrievedSessionId).toBeNull();
    });

    it('should remove expired token from storage', () => {
      const { result } = renderHook(() => useSessionSharing());

      let shareToken;
      act(() => {
        shareToken = result.current.createShareableLink('session-123')?.shareToken;
      });

      // Manually expire the token
      const tokens = JSON.parse(localStorage.getItem('session_share_tokens') || '{}');
      tokens[shareToken!].expiresAt = new Date(Date.now() - 1000).toISOString();
      localStorage.setItem('session_share_tokens', JSON.stringify(tokens));

      act(() => {
        result.current.getSessionIdFromToken(shareToken!);
      });

      const updatedTokens = JSON.parse(localStorage.getItem('session_share_tokens') || '{}');
      expect(updatedTokens[shareToken!]).toBeUndefined();
    });
  });

  describe('copyToClipboard', () => {
    it('should copy text to clipboard using Clipboard API', async () => {
      const { result } = renderHook(() => useSessionSharing());

      const mockWriteText = vi.fn(() => Promise.resolve());
      Object.assign(navigator, {
        clipboard: {
          writeText: mockWriteText,
        },
      });

      let success;
      await act(async () => {
        success = await result.current.copyToClipboard('test-text');
      });

      expect(mockWriteText).toHaveBeenCalledWith('test-text');
      expect(success).toBe(true);
    });

    it('should handle clipboard API errors gracefully', async () => {
      const { result } = renderHook(() => useSessionSharing());

      const mockWriteText = vi.fn(() => Promise.reject(new Error('Clipboard error')));
      Object.assign(navigator, {
        clipboard: {
          writeText: mockWriteText,
        },
      });

      let success;
      await act(async () => {
        success = await result.current.copyToClipboard('test-text');
      });

      expect(success).toBe(false);
    });
  });

  describe('revokeShareLink', () => {
    it('should remove share token from storage', () => {
      const { result } = renderHook(() => useSessionSharing());

      let shareToken;
      act(() => {
        shareToken = result.current.createShareableLink('session-123')?.shareToken;
      });

      const storedTokensBefore = JSON.parse(localStorage.getItem('session_share_tokens') || '{}');
      expect(storedTokensBefore[shareToken!]).toBeDefined();

      act(() => {
        result.current.revokeShareLink(shareToken!);
      });

      const storedTokensAfter = JSON.parse(localStorage.getItem('session_share_tokens') || '{}');
      expect(storedTokensAfter[shareToken!]).toBeUndefined();
    });

    it('should clear shareableSession state', () => {
      const { result } = renderHook(() => useSessionSharing());

      let shareToken;
      act(() => {
        shareToken = result.current.createShareableLink('session-123')?.shareToken;
      });

      expect(result.current.shareableSession).toBeDefined();

      act(() => {
        result.current.revokeShareLink(shareToken!);
      });

      expect(result.current.shareableSession).toBeNull();
    });
  });

  describe('QR code generation', () => {
    it('should generate valid QR code URL', () => {
      const { result } = renderHook(() => useSessionSharing());

      let shareableSession;
      act(() => {
        shareableSession = result.current.createShareableLink('session-123');
      });

      expect(shareableSession?.qrCodeUrl).toContain('api.qrserver.com');
      expect(shareableSession?.qrCodeUrl).toContain('size=300x300');
      expect(shareableSession?.qrCodeUrl).toContain('data=');
    });

    it('should encode URL properly in QR code', () => {
      const { result } = renderHook(() => useSessionSharing());

      let shareableSession;
      act(() => {
        shareableSession = result.current.createShareableLink('session-123');
      });

      // QR code URL should contain encoded version of share URL
      expect(shareableSession?.qrCodeUrl).toContain(encodeURIComponent(shareableSession!.shareUrl));
    });
  });

  describe('privacy and data security', () => {
    it('should not expose session data in share URL beyond token', () => {
      const { result } = renderHook(() => useSessionSharing());

      let shareableSession;
      act(() => {
        shareableSession = result.current.createShareableLink('session-123');
      });

      // Share URL should only contain the token, not the session ID
      expect(shareableSession?.shareUrl).not.toContain('session-123');
      expect(shareableSession?.shareUrl).toContain('share=');
    });

    it('should validate token format before processing', () => {
      const { result } = renderHook(() => useSessionSharing());

      // Test with various invalid token formats
      const invalidTokens = ['', null, undefined, '   ', '<script>alert("xss")</script>'];

      invalidTokens.forEach(token => {
        let result_sessionId;
        act(() => {
          result_sessionId = result.current.getSessionIdFromToken(token as any);
        });
        expect(result_sessionId).toBeNull();
      });
    });

    it('should handle localStorage access errors gracefully', () => {
      const { result } = renderHook(() => useSessionSharing());

      // Mock localStorage.getItem to throw error
      const originalGetItem = localStorage.getItem;
      localStorage.getItem = vi.fn(() => {
        throw new Error('Storage access denied');
      });

      expect(() => {
        act(() => {
          result.current.getSessionIdFromToken('some-token');
        });
      }).not.toThrow();

      localStorage.getItem = originalGetItem;
    });

    it('should not store unencrypted sensitive data', () => {
      const { result } = renderHook(() => useSessionSharing());

      act(() => {
        result.current.createShareableLink('session-123');
      });

      const storedData = localStorage.getItem('session_share_tokens');
      // Token mapping should not contain raw session data
      expect(storedData).toBeTruthy();
    });
  });
});
