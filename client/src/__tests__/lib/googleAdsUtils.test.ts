import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  AD_PLACEMENTS,
  initializeGoogleAds,
  pushAdUnit,
  getAdContainerAttributes,
  getResponsiveAdDimensions,
  trackAdEvent,
  getAdMetrics,
  setAdPreference,
  areAdsEnabled,
  clearAdHistory,
  validateAdsSetup,
} from '@/lib/googleAdsUtils';

describe('Google Ads Utils', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    delete (window as any).adsbygoogle;
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('AD_PLACEMENTS', () => {
    it('should define all required ad placements', () => {
      expect(AD_PLACEMENTS.HEADER_BANNER).toBeDefined();
      expect(AD_PLACEMENTS.SIDEBAR_SQUARE).toBeDefined();
      expect(AD_PLACEMENTS.FOOTER_BANNER).toBeDefined();
      expect(AD_PLACEMENTS.MOBILE_STICKY).toBeDefined();
      expect(AD_PLACEMENTS.SIDEBAR_VERTICAL).toBeDefined();
    });

    it('should have correct properties for each placement', () => {
      Object.values(AD_PLACEMENTS).forEach(placement => {
        expect(placement.id).toBeTruthy();
        expect(placement.slotId).toBeTruthy();
        expect(['display', 'in-feed', 'sticky', 'responsive']).toContain(placement.format);
        expect(placement.width).toBeGreaterThan(0);
        expect(placement.height).toBeGreaterThan(0);
        expect(typeof placement.responsive).toBe('boolean');
        expect(['high', 'medium', 'low']).toContain(placement.priority);
      });
    });

    it('should have auto-refresh intervals', () => {
      Object.values(AD_PLACEMENTS).forEach(placement => {
        if (placement.autoRefresh) {
          expect(placement.autoRefresh).toBeGreaterThan(0);
          expect(placement.autoRefresh).toBeLessThanOrEqual(60000); // Max 60 seconds
        }
      });
    });
  });

  describe('initializeGoogleAds', () => {
    it('should create script element', () => {
      const spy = vi.spyOn(document, 'createElement');
      initializeGoogleAds('test-publisher-id');

      expect(spy).toHaveBeenCalledWith('script');
      spy.mockRestore();
    });

    it('should set correct script attributes', () => {
      const spy = vi.spyOn(document.head, 'appendChild');
      initializeGoogleAds('test-publisher-id');

      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });

    it('should not duplicate script if already loaded', () => {
      (window as any).adsbygoogle = [];
      const spy = vi.spyOn(document.head, 'appendChild');

      initializeGoogleAds('test-publisher-id');

      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });
  });

  describe('pushAdUnit', () => {
    it('should push ad unit to adsbygoogle array', () => {
      (window as any).adsbygoogle = [];
      const initialLength = (window as any).adsbygoogle.length;

      pushAdUnit();

      expect((window as any).adsbygoogle.length).toBeGreaterThan(initialLength);
    });

    it('should handle missing adsbygoogle gracefully', () => {
      delete (window as any).adsbygoogle;

      expect(() => pushAdUnit()).not.toThrow();
    });
  });

  describe('getAdContainerAttributes', () => {
    it('should return correct ad attributes', () => {
      const attributes = getAdContainerAttributes(AD_PLACEMENTS.HEADER_BANNER);

      expect(attributes['data-ad-client']).toContain('ca-');
      expect(attributes['data-ad-slot']).toBe(AD_PLACEMENTS.HEADER_BANNER.slotId);
      expect(attributes['data-ad-format']).toBe('auto');
      expect(attributes['data-full-width-responsive']).toBe('true');
    });

    it('should handle non-responsive ads', () => {
      const nonResponsive = { ...AD_PLACEMENTS.HEADER_BANNER, responsive: false };
      const attributes = getAdContainerAttributes(nonResponsive);

      expect(attributes['data-full-width-responsive']).toBe('false');
    });
  });

  describe('getResponsiveAdDimensions', () => {
    it('should return mobile dimensions for small screens', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 320,
      });

      const dimensions = getResponsiveAdDimensions(AD_PLACEMENTS.HEADER_BANNER);

      expect(dimensions.width).toBe(320);
      expect(dimensions.height).toBe(50);
    });

    it('should return tablet dimensions for medium screens', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 800,
      });

      const dimensions = getResponsiveAdDimensions(AD_PLACEMENTS.HEADER_BANNER);

      expect(dimensions.width).toBe(728);
      expect(dimensions.height).toBe(90);
    });

    it('should return desktop dimensions for large screens', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1200,
      });

      const dimensions = getResponsiveAdDimensions(AD_PLACEMENTS.HEADER_BANNER);

      expect(dimensions.width).toBe(728);
      expect(dimensions.height).toBe(90);
    });
  });

  describe('trackAdEvent', () => {
    it('should track impression events', () => {
      trackAdEvent('header-banner', 'impression');

      const events = JSON.parse(localStorage.getItem('ad_events') || '[]');
      expect(events).toHaveLength(1);
      expect(events[0].eventType).toBe('impression');
      expect(events[0].placement).toBe('header-banner');
    });

    it('should track click events', () => {
      trackAdEvent('sidebar-square', 'click');

      const events = JSON.parse(localStorage.getItem('ad_events') || '[]');
      expect(events).toHaveLength(1);
      expect(events[0].eventType).toBe('click');
    });

    it('should track error events', () => {
      trackAdEvent('footer-banner', 'error');

      const events = JSON.parse(localStorage.getItem('ad_events') || '[]');
      expect(events).toHaveLength(1);
      expect(events[0].eventType).toBe('error');
    });

    it('should keep only last 100 events', () => {
      for (let i = 0; i < 150; i++) {
        trackAdEvent(`placement-${i}`, 'impression');
      }

      const events = JSON.parse(localStorage.getItem('ad_events') || '[]');
      expect(events.length).toBeLessThanOrEqual(100);
    });

    it('should include timestamp', () => {
      trackAdEvent('test', 'impression');

      const events = JSON.parse(localStorage.getItem('ad_events') || '[]');
      expect(events[0].timestamp).toBeTruthy();
      expect(new Date(events[0].timestamp)).toBeInstanceOf(Date);
    });
  });

  describe('getAdMetrics', () => {
    it('should calculate click-through rate', () => {
      trackAdEvent('test', 'impression');
      trackAdEvent('test', 'impression');
      trackAdEvent('test', 'click');

      const metrics = getAdMetrics();

      expect(metrics.totalImpressions).toBe(2);
      expect(metrics.totalClicks).toBe(1);
      expect(metrics.clickThroughRate).toBe(50);
    });

    it('should return 0 CTR when no impressions', () => {
      const metrics = getAdMetrics();

      expect(metrics.clickThroughRate).toBe(0);
    });

    it('should identify top placements', () => {
      trackAdEvent('placement-a', 'impression');
      trackAdEvent('placement-a', 'impression');
      trackAdEvent('placement-a', 'impression');
      trackAdEvent('placement-b', 'impression');
      trackAdEvent('placement-c', 'impression');

      const metrics = getAdMetrics();

      expect(metrics.topPlacements[0]).toBe('placement-a');
    });

    it('should return empty metrics on error', () => {
      localStorage.setItem('ad_events', 'invalid json');

      const metrics = getAdMetrics();

      expect(metrics.totalImpressions).toBe(0);
      expect(metrics.totalClicks).toBe(0);
      expect(metrics.clickThroughRate).toBe(0);
    });
  });

  describe('Ad Preferences', () => {
    it('should set ad preference to enabled', () => {
      setAdPreference(true);

      expect(areAdsEnabled()).toBe(true);
    });

    it('should set ad preference to disabled', () => {
      setAdPreference(false);

      expect(areAdsEnabled()).toBe(false);
    });

    it('should default to enabled', () => {
      localStorage.clear();

      expect(areAdsEnabled()).toBe(true);
    });

    it('should handle invalid stored preference', () => {
      localStorage.setItem('ads_enabled', 'invalid');

      expect(areAdsEnabled()).toBe(true);
    });
  });

  describe('clearAdHistory', () => {
    it('should clear all ad events', () => {
      trackAdEvent('test', 'impression');
      trackAdEvent('test', 'click');

      clearAdHistory();

      const events = JSON.parse(localStorage.getItem('ad_events') || '[]');
      expect(events).toHaveLength(0);
    });
  });

  describe('validateAdsSetup', () => {
    it('should return validation result object', () => {
      const result = validateAdsSetup();

      expect(result.isValid).toBeDefined();
      expect(Array.isArray(result.errors)).toBe(true);
      expect(Array.isArray(result.warnings)).toBe(true);
    });

    it('should warn about missing publisher ID', () => {
      delete process.env.VITE_GOOGLE_ADS_PUBLISHER_ID;

      const result = validateAdsSetup();

      expect(result.warnings.length).toBeGreaterThan(0);
    });

    it('should warn about placeholder slot IDs', () => {
      const result = validateAdsSetup();

      expect(result.warnings.some(w => w.includes('placeholder'))).toBe(true);
    });
  });

  describe('Revenue Optimization', () => {
    it('should have high-CPM ad formats', () => {
      const highCPMFormats = ['728x90', '300x250', '970x90'];
      const placements = Object.values(AD_PLACEMENTS);

      const hasHighCPM = placements.some(p => {
        const format = `${p.width}x${p.height}`;
        return highCPMFormats.includes(format);
      });

      expect(hasHighCPM).toBe(true);
    });

    it('should have auto-refresh for increased impressions', () => {
      const placementsWithRefresh = Object.values(AD_PLACEMENTS).filter(p => p.autoRefresh);

      expect(placementsWithRefresh.length).toBeGreaterThan(0);
    });

    it('should prioritize high-value placements', () => {
      const highPriority = Object.values(AD_PLACEMENTS).filter(p => p.priority === 'high');

      expect(highPriority.length).toBeGreaterThan(0);
    });

    it('should have multiple placement types', () => {
      const formats = new Set(Object.values(AD_PLACEMENTS).map(p => p.format));

      expect(formats.size).toBeGreaterThan(1);
    });
  });
});
