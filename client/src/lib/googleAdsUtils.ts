/**
 * Google AdSense Integration Utilities
 * Handles ad placement, configuration, and revenue optimization
 * 
 * Revenue Strategy:
 * - Multiple ad placements for maximum impressions
 * - Responsive ad units for mobile/desktop optimization
 * - Auto-refresh for increased impressions
 * - High-CPM placements (728x90, 300x250, 970x90)
 */

export interface AdPlacement {
  id: string;
  slotId: string;
  format: 'display' | 'in-feed' | 'sticky' | 'responsive';
  width: number;
  height: number;
  responsive: boolean;
  autoRefresh?: number; // milliseconds
  priority: 'high' | 'medium' | 'low';
}

export interface GoogleAdsConfig {
  publisherId: string;
  enabled: boolean;
  placements: AdPlacement[];
}

/**
 * Ad placements optimized for revenue
 * High-CPM formats: 728x90, 300x250, 970x90
 */
export const AD_PLACEMENTS: Record<string, AdPlacement> = {
  HEADER_BANNER: {
    id: 'header-banner',
    slotId: '7816394005', // Placeholder - replace with your slot ID
    format: 'display',
    width: 728,
    height: 90,
    responsive: true,
    autoRefresh: 30000, // Refresh every 30 seconds
    priority: 'high',
  },
  SIDEBAR_SQUARE: {
    id: 'sidebar-square',
    slotId: '7816394006', // Placeholder
    format: 'display',
    width: 300,
    height: 250,
    responsive: true,
    autoRefresh: 45000, // Refresh every 45 seconds
    priority: 'high',
  },
  FOOTER_BANNER: {
    id: 'footer-banner',
    slotId: '7816394007', // Placeholder
    format: 'display',
    width: 970,
    height: 90,
    responsive: true,
    autoRefresh: 60000, // Refresh every 60 seconds
    priority: 'high',
  },
  MOBILE_STICKY: {
    id: 'mobile-sticky',
    slotId: '7816394008', // Placeholder
    format: 'sticky',
    width: 320,
    height: 50,
    responsive: true,
    autoRefresh: 30000,
    priority: 'medium',
  },
  SIDEBAR_VERTICAL: {
    id: 'sidebar-vertical',
    slotId: '7816394009', // Placeholder
    format: 'display',
    width: 300,
    height: 600,
    responsive: true,
    autoRefresh: 45000,
    priority: 'medium',
  },
};

/**
 * Initialize Google AdSense script
 * Must be called once on app load
 */
export function initializeGoogleAds(publisherId: string): void {
  if (typeof window === 'undefined') return;

  // Check if already loaded
  if ((window as any).adsbygoogle) {
    return;
  }

  // Create script element
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${publisherId}`;
  script.crossOrigin = 'anonymous';

  // Add to document head
  document.head.appendChild(script);

  // Initialize ads array
  (window as any).adsbygoogle = (window as any).adsbygoogle || [];
}

/**
 * Push ad unit for rendering
 * Call this after ad container is mounted in DOM
 */
export function pushAdUnit(): void {
  if (typeof window === 'undefined') return;

  try {
    (window as any).adsbygoogle = (window as any).adsbygoogle || [];
    (window as any).adsbygoogle.push({});
  } catch (error) {
    console.error('Error pushing ad unit:', error);
  }
}

/**
 * Generate ad container attributes
 */
export function getAdContainerAttributes(placement: AdPlacement): Record<string, string> {
  return {
    'data-ad-client': `ca-${import.meta.env.VITE_GOOGLE_ADS_PUBLISHER_ID || 'pub-placeholder'}`,
    'data-ad-slot': placement.slotId,
    'data-ad-format': placement.responsive ? 'auto' : 'rectangle',
    'data-full-width-responsive': placement.responsive ? 'true' : 'false',
  };
}

/**
 * Get responsive ad dimensions for current viewport
 */
export function getResponsiveAdDimensions(placement: AdPlacement): { width: number; height: number } {
  if (typeof window === 'undefined') {
    return { width: placement.width, height: placement.height };
  }

  const screenWidth = window.innerWidth;

  // Mobile (< 640px)
  if (screenWidth < 640) {
    return { width: 320, height: 50 }; // Mobile banner
  }

  // Tablet (640px - 1024px)
  if (screenWidth < 1024) {
    return { width: 728, height: 90 }; // Leaderboard
  }

  // Desktop (> 1024px)
  return { width: placement.width, height: placement.height };
}

/**
 * Track ad impressions and clicks for analytics
 */
export function trackAdEvent(
  placement: string,
  eventType: 'impression' | 'click' | 'error'
): void {
  try {
    const event = {
      timestamp: new Date().toISOString(),
      placement,
      eventType,
      url: window.location.href,
    };

    // Store in localStorage for analytics
    const adEvents = JSON.parse(localStorage.getItem('ad_events') || '[]');
    adEvents.push(event);

    // Keep only last 100 events
    if (adEvents.length > 100) {
      adEvents.shift();
    }

    localStorage.setItem('ad_events', JSON.stringify(adEvents));
  } catch (error) {
    console.error('Error tracking ad event:', error);
  }
}

/**
 * Get ad performance metrics
 */
export function getAdMetrics(): {
  totalImpressions: number;
  totalClicks: number;
  clickThroughRate: number;
  topPlacements: string[];
} {
  try {
    const adEvents = JSON.parse(localStorage.getItem('ad_events') || '[]');

    const impressions = adEvents.filter((e: any) => e.eventType === 'impression').length;
    const clicks = adEvents.filter((e: any) => e.eventType === 'click').length;
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;

    // Count impressions by placement
    const placementCounts: Record<string, number> = {};
    adEvents.forEach((e: any) => {
      placementCounts[e.placement] = (placementCounts[e.placement] || 0) + 1;
    });

    const topPlacements = Object.entries(placementCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([placement]) => placement);

    return {
      totalImpressions: impressions,
      totalClicks: clicks,
      clickThroughRate: ctr,
      topPlacements,
    };
  } catch (error) {
    console.error('Error getting ad metrics:', error);
    return {
      totalImpressions: 0,
      totalClicks: 0,
      clickThroughRate: 0,
      topPlacements: [],
    };
  }
}

/**
 * Enable/disable ads based on user preference
 */
export function setAdPreference(enabled: boolean): void {
  localStorage.setItem('ads_enabled', JSON.stringify(enabled));
}

/**
 * Check if ads are enabled
 */
export function areAdsEnabled(): boolean {
  try {
    return JSON.parse(localStorage.getItem('ads_enabled') ?? 'true');
  } catch {
    return true;
  }
}

/**
 * Clear ad event history
 */
export function clearAdHistory(): void {
  localStorage.removeItem('ad_events');
}

/**
 * Validate Google AdSense setup
 */
export function validateAdsSetup(): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check if publisher ID is set
  if (!import.meta.env.VITE_GOOGLE_ADS_PUBLISHER_ID) {
    warnings.push('Google Ads Publisher ID not configured. Using placeholder.');
  }

  // Check if script is loaded
  if (typeof window !== 'undefined' && !(window as any).adsbygoogle) {
    warnings.push('Google AdSense script not yet loaded.');
  }

  // Check if ad slots are configured
  const slots = Object.values(AD_PLACEMENTS);
  const placeholderSlots = slots.filter(s => s.slotId.startsWith('7816394'));
  if (placeholderSlots.length > 0) {
    warnings.push(`${placeholderSlots.length} ad slots using placeholder IDs.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
