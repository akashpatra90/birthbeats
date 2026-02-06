# Google AdSense Integration Guide

## Overview

This guide explains how to set up Google AdSense for maximum revenue while maintaining a non-intrusive user experience.

## Revenue Optimization Strategy

### Ad Placements (5 Strategic Locations)

1. **Header Banner (728x90)** - High CPM
   - Location: Top of page
   - Refresh: Every 30 seconds
   - Priority: HIGH
   - Expected CTR: 0.5-1.5%

2. **Sidebar Square (300x250)** - Highest CPM
   - Location: Right sidebar (desktop only)
   - Refresh: Every 45 seconds
   - Priority: HIGH
   - Expected CTR: 0.8-2%

3. **Footer Banner (970x90)** - High CPM
   - Location: Bottom of page
   - Refresh: Every 60 seconds
   - Priority: HIGH
   - Expected CTR: 0.3-1%

4. **Mobile Sticky (320x50)** - Medium CPM
   - Location: Bottom of screen (mobile only)
   - Refresh: Every 30 seconds
   - Priority: MEDIUM
   - Expected CTR: 0.5-1.5%

5. **Sidebar Vertical (300x600)** - High CPM
   - Location: Right sidebar (desktop only)
   - Refresh: Every 45 seconds
   - Priority: MEDIUM
   - Expected CTR: 0.6-1.5%

### Expected Revenue

Based on typical CPM rates for health/pregnancy niche:

- **CPM Range**: $5-$15 per 1000 impressions
- **With 1000 daily users**: $5-$15/day
- **With 10,000 daily users**: $50-$150/day
- **With 100,000 daily users**: $500-$1500/day

## Setup Instructions

### Step 1: Create Google AdSense Account

1. Go to [Google AdSense](https://www.google.com/adsense/start/)
2. Sign in with your Google account
3. Enter your website URL
4. Complete the verification process
5. Wait for approval (typically 24-48 hours)

### Step 2: Get Your Publisher ID

1. Log in to AdSense
2. Go to Settings → Account
3. Find your "Publisher ID" (format: `pub-xxxxxxxxxxxxxxxx`)
4. Copy this ID

### Step 3: Configure Environment Variables

Create or update `.env.local`:

```env
VITE_GOOGLE_ADS_PUBLISHER_ID=pub-xxxxxxxxxxxxxxxx
```

### Step 4: Update Ad Slot IDs

In `client/src/lib/googleAdsUtils.ts`, replace placeholder slot IDs:

1. Log in to AdSense
2. Go to Ads → Ad Units
3. Create new ad units or use existing ones
4. Copy the slot IDs
5. Update the `AD_PLACEMENTS` object:

```typescript
export const AD_PLACEMENTS: Record<string, AdPlacement> = {
  HEADER_BANNER: {
    slotId: 'YOUR_SLOT_ID_HERE', // Replace with actual slot ID
    // ... rest of config
  },
  // ... repeat for other placements
};
```

### Step 5: Test Configuration

1. Run the development server: `pnpm dev`
2. Check browser console for warnings
3. Verify ads are loading (may show test ads initially)
4. Check AdSense dashboard for impressions

## Ad Unit Configuration

### High-CPM Formats

The app uses high-CPM ad formats to maximize revenue:

- **728x90** - Leaderboard (high CPM, good visibility)
- **300x250** - Medium Rectangle (highest CPM, premium format)
- **970x90** - Wide Skyscraper (high CPM, desktop only)
- **320x50** - Mobile Banner (good for mobile traffic)
- **300x600** - Half Page (high CPM, desktop only)

### Responsive Ads

All ads are configured as responsive, which:
- Automatically adjusts size for different devices
- Improves fill rates
- Increases revenue potential
- Provides better user experience

## Auto-Refresh Strategy

Ads automatically refresh to increase impressions:

- **Header Banner**: 30 seconds
- **Sidebar Square**: 45 seconds
- **Footer Banner**: 60 seconds
- **Mobile Sticky**: 30 seconds
- **Sidebar Vertical**: 45 seconds

This strategy maximizes impressions while avoiding user annoyance.

## User Experience Optimization

### Non-Intrusive Placement

- Ads placed in natural content flow
- No pop-ups or interstitials
- Sticky mobile ad only on small screens
- Desktop sidebar ads don't interfere with timer
- Ads don't block core functionality

### User Control

Users can disable ads if desired:

```typescript
import { setAdPreference } from '@/lib/googleAdsUtils';

// Disable ads
setAdPreference(false);

// Enable ads
setAdPreference(true);
```

## Monitoring & Analytics

### Track Ad Performance

The app automatically tracks:
- Impressions per placement
- Click-through rate (CTR)
- Top-performing placements
- Error events

### View Metrics

```typescript
import { getAdMetrics } from '@/lib/googleAdsUtils';

const metrics = getAdMetrics();
console.log(metrics);
// {
//   totalImpressions: 1250,
//   totalClicks: 15,
//   clickThroughRate: 1.2,
//   topPlacements: ['sidebar-square', 'header-banner', 'mobile-sticky']
// }
```

### AdSense Dashboard

Monitor revenue in AdSense:
1. Log in to AdSense
2. Go to Reports
3. View earnings by ad unit
4. Analyze performance trends
5. Optimize based on data

## Optimization Tips

### 1. Ad Placement

- **Best Performing**: 300x250 (medium rectangle)
- **Good Performing**: 728x90 (leaderboard)
- **Mobile**: 320x50 (mobile banner)

### 2. Content Quality

- High-quality, relevant content increases CPM
- Pregnancy/health niche has good CPM rates
- Regular content updates improve performance

### 3. Traffic Quality

- Organic traffic has higher CPM than referral
- Returning visitors have better engagement
- Mobile traffic may have lower CPM

### 4. Seasonal Trends

- Pregnancy-related searches peak in winter
- Plan content calendar accordingly
- Expect revenue fluctuations

## Compliance & Policies

### Google AdSense Policies

Ensure compliance with:
- No click fraud or artificial impressions
- No misleading content
- No adult content
- No copyrighted material
- No malware or viruses

### User Privacy

- Ads respect user privacy settings
- Comply with GDPR/CCPA
- Transparent about data usage
- Users can opt-out of personalized ads

## Troubleshooting

### Ads Not Showing

1. Check Publisher ID is correct
2. Verify slot IDs are valid
3. Check browser console for errors
4. Wait 24-48 hours after setup
5. Check AdSense account status

### Low Revenue

1. Check traffic quality
2. Review ad placement effectiveness
3. Analyze CTR by placement
4. Optimize content for keywords
5. Consider A/B testing placements

### High Bounce Rate

1. Ensure ads don't interfere with UX
2. Check ad placement visibility
3. Verify ads load quickly
4. Review ad relevance
5. Consider reducing ad density

## Advanced Configuration

### Custom Ad Sizes

To add custom ad sizes:

```typescript
export const AD_PLACEMENTS: Record<string, AdPlacement> = {
  CUSTOM_AD: {
    id: 'custom-ad',
    slotId: 'YOUR_SLOT_ID',
    format: 'display',
    width: 336,
    height: 280,
    responsive: true,
    autoRefresh: 45000,
    priority: 'medium',
  },
};
```

### Conditional Ad Display

Show ads only for certain users:

```typescript
import { areAdsEnabled } from '@/lib/googleAdsUtils';

if (areAdsEnabled()) {
  // Show ads
}
```

### A/B Testing

Track performance by placement:

```typescript
import { getAdMetrics } from '@/lib/googleAdsUtils';

const metrics = getAdMetrics();
metrics.topPlacements.forEach(placement => {
  console.log(`Top performer: ${placement}`);
});
```

## Support & Resources

- [Google AdSense Help](https://support.google.com/adsense)
- [AdSense Policies](https://support.google.com/adsense/answer/48182)
- [Best Practices](https://support.google.com/adsense/answer/7666220)
- [Troubleshooting](https://support.google.com/adsense/answer/10162)

## Next Steps

1. ✅ Create AdSense account
2. ✅ Get Publisher ID
3. ✅ Configure environment variables
4. ✅ Update slot IDs
5. ✅ Test configuration
6. ✅ Monitor performance
7. ✅ Optimize based on data
8. ✅ Scale traffic

---

**Note**: Revenue estimates are based on typical CPM rates for health/pregnancy niche. Actual earnings depend on traffic volume, quality, and user engagement.
