import { useEffect } from 'react';
import { initializeGoogleAds, validateAdsSetup } from '@/lib/googleAdsUtils';

interface AdPlacementManagerProps {
  publisherId?: string;
}

/**
 * Ad Placement Manager Component
 * Initializes Google AdSense and manages global ad configuration
 * Should be placed once at the app root level
 */
export function AdPlacementManager({ publisherId }: AdPlacementManagerProps) {
  useEffect(() => {
    // Initialize Google AdSense
    const id = publisherId || import.meta.env.VITE_GOOGLE_ADS_PUBLISHER_ID || 'pub-placeholder';
    initializeGoogleAds(id);

    // Validate setup
    const validation = validateAdsSetup();

    if (validation.errors.length > 0) {
      console.error('Ad setup errors:', validation.errors);
    }

    if (validation.warnings.length > 0) {
      console.warn('Ad setup warnings:', validation.warnings);
    }

    // Log setup status in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Google Ads initialized:', {
        publisherId: id,
        valid: validation.isValid,
        warnings: validation.warnings,
      });
    }
  }, [publisherId]);

  // This component doesn't render anything
  return null;
}
