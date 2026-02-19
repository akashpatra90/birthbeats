import { useEffect, useRef } from 'react';
import { pushAdUnit, trackAdEvent, areAdsEnabled } from '@/lib/googleAdsUtils';

interface GoogleAdUnitProps {
  slotId: string;
  format?: 'auto' | 'rectangle' | 'vertical' | 'horizontal';
  fullWidth?: boolean;
  className?: string;
  placement: string;
}

/**
 * Google AdSense Ad Unit Component
 * Renders responsive ads with automatic refresh
 */
export function GoogleAdUnit({
  slotId,
  format = 'auto',
  fullWidth = true,
  className = '',
  placement,
}: GoogleAdUnitProps) {
  const adRef = useRef<HTMLDivElement>(null);
  const hasInitialized = useRef(false);

  useEffect(() => {
    // Check if ads are enabled
    if (!areAdsEnabled()) {
      return;
    }

    // Avoid double initialization
    if (hasInitialized.current) {
      return;
    }

    hasInitialized.current = true;

    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      try {
        // Push ad unit for rendering
        pushAdUnit();

        // Track impression
        trackAdEvent(placement, 'impression');

        // Add click tracking
        if (adRef.current) {
          adRef.current.addEventListener('click', () => {
            trackAdEvent(placement, 'click');
          });
        }
      } catch (error) {
        console.error('Error initializing ad unit:', error);
        trackAdEvent(placement, 'error');
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [slotId, placement]);

  if (!areAdsEnabled()) {
    return null;
  }

  return (
    <div
      ref={adRef}
      className={`ad-container ${className}`}
      data-placement={placement}
      style={{
        minHeight: '90px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <ins
        className="adsbygoogle"
        style={{
          display: 'block',
          textAlign: 'center',
        }}
        data-ad-client={`ca-${import.meta.env.VITE_GOOGLE_ADS_PUBLISHER_ID || 'pub-placeholder'}`}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive={fullWidth ? 'true' : 'false'}
      />
    </div>
  );
}
