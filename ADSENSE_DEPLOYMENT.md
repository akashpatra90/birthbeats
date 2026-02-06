# Google AdSense Deployment & Configuration Guide

## Complete Step-by-Step Setup Instructions

This guide walks you through setting up Google AdSense for the Contraction Timer application and enabling ads after deployment to a custom domain.

---

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Deploy to Custom Domain](#deploy-to-custom-domain)
3. [Google AdSense Account Setup](#google-adsense-account-setup)
4. [Configure Application](#configure-application)
5. [Enable Ads](#enable-ads)
6. [Monitor Performance](#monitor-performance)
7. [Troubleshooting](#troubleshooting)
8. [Revenue Optimization](#revenue-optimization)

---

## Pre-Deployment Checklist

Before deploying to a custom domain, ensure:

- [ ] Domain registered and DNS configured
- [ ] SSL/HTTPS certificate installed
- [ ] Application builds successfully (`pnpm build`)
- [ ] All tests pass (`pnpm vitest run`)
- [ ] Environment variables configured
- [ ] Google AdSense account created (or ready to create)

---

## Deploy to Custom Domain

### Step 1: Choose Hosting Provider

Recommended options for static sites:

| Provider | Setup Time | Cost | Features |
|----------|-----------|------|----------|
| **Vercel** | 5 min | Free | Automatic deployments, CDN, analytics |
| **Netlify** | 5 min | Free | Drag-drop, continuous deployment |
| **GitHub Pages** | 10 min | Free | Git-based, simple setup |
| **AWS S3 + CloudFront** | 20 min | $0.50-5/mo | Scalable, enterprise-grade |
| **Manus** | 2 min | Included | Built-in, automatic HTTPS |

### Step 2: Build Application

```bash
cd /home/ubuntu/contraction-timer
pnpm install
pnpm build
```

Output files in `dist/` directory:
- `dist/index.html` — Main HTML file
- `dist/src/` — JavaScript bundles
- `dist/public/` — Static assets

### Step 3: Deploy to Vercel (Recommended)

**Option A: Via Vercel CLI**

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod

# Follow prompts:
# - Link to existing project or create new
# - Select framework: "Other"
# - Build command: pnpm build
# - Output directory: dist
```

**Option B: Via GitHub**

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Select GitHub repository
5. Configure build settings
6. Click "Deploy"

### Step 4: Connect Custom Domain

**In Vercel Dashboard:**

1. Go to Project Settings → Domains
2. Click "Add Domain"
3. Enter your domain (e.g., `contractiontimer.com`)
4. Follow DNS configuration instructions
5. Wait for DNS propagation (5-30 minutes)

**DNS Configuration:**

Add these records to your domain registrar:

```
Type: CNAME
Name: @
Value: cname.vercel.com

Type: CNAME
Name: www
Value: cname.vercel.com
```

Or use Vercel's nameservers:
```
ns1.vercel.com
ns2.vercel.com
```

### Step 5: Verify HTTPS

After DNS propagates:

```bash
# Test HTTPS
curl -I https://yourdomain.com

# Should return:
# HTTP/2 200
```

---

## Google AdSense Account Setup

### Step 1: Create Google AdSense Account

1. Go to [Google AdSense](https://www.google.com/adsense/start/)
2. Sign in with your Google account
3. Enter your website URL (e.g., `https://contractiontimer.com`)
4. Select your country
5. Accept terms and conditions
6. Click "Create account"

### Step 2: Add Website to AdSense

1. Log in to AdSense
2. Go to Sites → Add site
3. Enter your domain
4. Add AdSense code to your site (we've already done this)
5. Click "Request review"

### Step 3: Wait for Approval

**Timeline:**
- Initial review: 24-48 hours
- Full approval: 1-2 weeks

**During review:**
- Your site must be live and accessible
- Content must be original and valuable
- No prohibited content (adult, violence, etc.)
- Minimum traffic recommended (100+ daily users)

**Check Status:**
1. Log in to AdSense
2. Go to Account → Sites
3. Check approval status

### Step 4: Get Your Publisher ID

Once approved:

1. Go to Settings → Account
2. Find "Publisher ID" (format: `pub-xxxxxxxxxxxxxxxx`)
3. Copy this ID

---

## Configure Application

### Step 1: Set Environment Variables

Create `.env.local` file in project root:

```env
# Google AdSense Configuration
VITE_GOOGLE_ADS_PUBLISHER_ID=pub-xxxxxxxxxxxxxxxx
```

Replace `pub-xxxxxxxxxxxxxxxx` with your actual Publisher ID.

### Step 2: Create Ad Units

In Google AdSense:

1. Go to Ads → Ad units
2. Click "Create new ad unit"
3. Enter ad unit name (e.g., "Header Banner")
4. Select ad format and size
5. Click "Create"
6. Copy the slot ID (format: `1234567890`)

**Create these 5 ad units:**

| Name | Format | Size | Slot ID |
|------|--------|------|---------|
| Header Banner | Display | 728x90 | __________ |
| Sidebar Square | Display | 300x250 | __________ |
| Footer Banner | Display | 970x90 | __________ |
| Mobile Sticky | Display | 320x50 | __________ |
| Sidebar Vertical | Display | 300x600 | __________ |

### Step 3: Update Slot IDs

Edit `client/src/lib/googleAdsUtils.ts`:

```typescript
export const AD_PLACEMENTS: Record<string, AdPlacement> = {
  HEADER_BANNER: {
    id: 'header-banner',
    slotId: '1234567890',  // Replace with your slot ID
    // ... rest of config
  },
  SIDEBAR_SQUARE: {
    id: 'sidebar-square',
    slotId: '1234567891',  // Replace with your slot ID
    // ... rest of config
  },
  FOOTER_BANNER: {
    id: 'footer-banner',
    slotId: '1234567892',  // Replace with your slot ID
    // ... rest of config
  },
  MOBILE_STICKY: {
    id: 'mobile-sticky',
    slotId: '1234567893',  // Replace with your slot ID
    // ... rest of config
  },
  SIDEBAR_VERTICAL: {
    id: 'sidebar-vertical',
    slotId: '1234567894',  // Replace with your slot ID
    // ... rest of config
  },
};
```

### Step 4: Update HTML Template

Edit `client/index.html`:

Replace the placeholder in the Google AdSense script tag:

```html
<!-- Before -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-placeholder" crossorigin="anonymous"></script>

<!-- After -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-xxxxxxxxxxxxxxxx" crossorigin="anonymous"></script>
```

Replace `pub-xxxxxxxxxxxxxxxx` with your Publisher ID.

### Step 5: Rebuild and Deploy

```bash
# Build with new configuration
pnpm build

# Deploy to production
vercel --prod
```

---

## Enable Ads

### Step 1: Verify Ads Display

1. Visit your website: `https://yourdomain.com`
2. Open browser DevTools (F12)
3. Go to Console tab
4. Check for errors (should be none)
5. Look for ad containers on page

**Expected ad placements:**
- Header: Top of page (728x90)
- Sidebar: Right side on desktop (300x250)
- Footer: Bottom of page (970x90)
- Mobile: Bottom on mobile devices (320x50)

### Step 2: Test Ad Loading

In browser console:

```javascript
// Check if AdSense script loaded
console.log(window.adsbygoogle);

// Should output: []

// Check if ads are enabled
import { areAdsEnabled } from './lib/googleAdsUtils.js';
console.log(areAdsEnabled());

// Should output: true
```

### Step 3: Monitor Ad Status

In AdSense Dashboard:

1. Go to Reports → Overview
2. Check "Impressions" (should show > 0 after 24 hours)
3. Check "Clicks" and "CTR"
4. View earnings

**Note:** First impressions may take 24-48 hours to appear.

### Step 4: Enable Auto-Refresh (Optional)

Ads automatically refresh every 30-60 seconds to increase impressions. This is already configured in `googleAdsUtils.ts`.

To adjust refresh intervals:

```typescript
export const AD_PLACEMENTS: Record<string, AdPlacement> = {
  HEADER_BANNER: {
    autoRefresh: 30000,  // Refresh every 30 seconds
    // ...
  },
  // ...
};
```

**Recommended intervals:**
- High-traffic areas: 30 seconds
- Medium-traffic areas: 45 seconds
- Low-traffic areas: 60 seconds

---

## Monitor Performance

### Step 1: Check AdSense Reports

**Daily:**
1. Log in to AdSense
2. Go to Reports → Overview
3. Check impressions, clicks, CTR, earnings

**Weekly:**
1. Go to Reports → By ad unit
2. Identify top-performing placements
3. Identify underperforming placements

**Monthly:**
1. Go to Reports → Performance reports
2. Analyze trends
3. Plan optimizations

### Step 2: Track Metrics

**Key Metrics:**

| Metric | Target | Formula |
|--------|--------|---------|
| **CPM** | $5-15 | (Earnings / Impressions) × 1000 |
| **CTR** | 0.5-2% | (Clicks / Impressions) × 100 |
| **RPM** | $2-8 | (Earnings / Page Views) × 1000 |
| **CPC** | $0.50-5 | Earnings / Clicks |

### Step 3: Use Built-in Analytics

The app tracks ad metrics locally:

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

### Step 4: Set Up Google Analytics

1. Create Google Analytics 4 property
2. Add tracking code to `client/index.html`
3. Track ad-related events
4. Monitor user behavior

---

## Troubleshooting

### Ads Not Showing

**Problem:** No ads visible on website

**Solutions:**

1. **Check Publisher ID:**
   ```bash
   # Verify in environment
   echo $VITE_GOOGLE_ADS_PUBLISHER_ID
   
   # Should output: pub-xxxxxxxxxxxxxxxx
   ```

2. **Check Slot IDs:**
   - Log in to AdSense
   - Go to Ads → Ad units
   - Verify slot IDs match in code

3. **Check AdSense Status:**
   - Log in to AdSense
   - Go to Account → Sites
   - Verify site is approved
   - Check for policy violations

4. **Wait for Approval:**
   - New sites take 24-48 hours
   - Check status in AdSense dashboard
   - Don't click your own ads (policy violation)

5. **Check Browser Console:**
   ```javascript
   // In DevTools Console
   console.log(window.adsbygoogle);
   
   // Should show: []
   // If undefined, script didn't load
   ```

6. **Clear Cache:**
   - Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
   - Clear cookies
   - Try incognito window

### Low Earnings

**Problem:** Ads showing but earnings are very low

**Solutions:**

1. **Increase Traffic:**
   - Optimize for search engines
   - Share on social media
   - Build backlinks
   - Create quality content

2. **Improve Ad Placement:**
   - Move ads to above-the-fold
   - Increase ad density (but not too much)
   - Test different sizes
   - Use high-CPM formats (300x250, 728x90)

3. **Target Better Keywords:**
   - Focus on high-CPM niches
   - Optimize content for keywords
   - Use long-tail keywords
   - Target commercial intent

4. **Improve User Experience:**
   - Reduce page load time
   - Optimize for mobile
   - Improve content quality
   - Reduce bounce rate

5. **Check Ad Relevance:**
   - Ensure content matches ads
   - Use descriptive titles and meta tags
   - Include relevant keywords
   - Update content regularly

### Policy Violations

**Problem:** AdSense account suspended or ads disabled

**Common violations:**
- Clicking your own ads
- Encouraging clicks on ads
- Misleading content
- Adult content
- Copyrighted material
- Malware or viruses

**Solutions:**

1. **Review Policies:**
   - Read AdSense policies carefully
   - Check program policies
   - Review content policies

2. **Appeal:**
   - Log in to AdSense
   - Go to Account → Account status
   - Click "Appeal"
   - Provide explanation

3. **Fix Issues:**
   - Remove violating content
   - Update privacy policy
   - Add disclaimer
   - Verify compliance

### Ad Quality Issues

**Problem:** Ads are irrelevant or low-quality

**Solutions:**

1. **Improve Content:**
   - Write high-quality content
   - Use proper formatting
   - Include images and videos
   - Update regularly

2. **Use Ad Filters:**
   - Block low-quality advertisers
   - Set category preferences
   - Configure sensitive categories

3. **Optimize Placement:**
   - Test different positions
   - Adjust ad density
   - Use responsive ads
   - Monitor performance

---

## Revenue Optimization

### Strategy 1: Increase Traffic

**Actions:**
- SEO optimization (keywords, meta tags, backlinks)
- Social media marketing
- Content marketing
- Email marketing
- Paid advertising

**Expected Impact:** +50-200% revenue increase

### Strategy 2: Improve Ad Placement

**Actions:**
- Move ads above-the-fold
- Increase ad density (max 3 per page)
- Use high-CPM formats
- Test different positions
- Monitor performance

**Expected Impact:** +20-50% revenue increase

### Strategy 3: Target Better Keywords

**Actions:**
- Research high-CPM keywords
- Optimize content for keywords
- Use long-tail keywords
- Target commercial intent
- Create buyer-focused content

**Expected Impact:** +30-100% revenue increase

### Strategy 4: Improve User Experience

**Actions:**
- Optimize page speed
- Mobile optimization
- Reduce bounce rate
- Improve content quality
- Add interactive features

**Expected Impact:** +10-30% revenue increase

### Strategy 5: Diversify Revenue

**Actions:**
- Add affiliate marketing
- Sell digital products
- Offer services
- Create premium content
- Accept donations

**Expected Impact:** +100-500% revenue increase

---

## Revenue Projections

Based on typical CPM rates for health/pregnancy niche:

### Conservative Estimate

| Daily Users | Monthly Impressions | CPM | Monthly Revenue |
|------------|-------------------|-----|-----------------|
| 100 | 3,000 | $5 | $15 |
| 500 | 15,000 | $5 | $75 |
| 1,000 | 30,000 | $5 | $150 |
| 5,000 | 150,000 | $5 | $750 |
| 10,000 | 300,000 | $5 | $1,500 |

### Optimistic Estimate

| Daily Users | Monthly Impressions | CPM | Monthly Revenue |
|------------|-------------------|-----|-----------------|
| 100 | 5,000 | $15 | $75 |
| 500 | 25,000 | $15 | $375 |
| 1,000 | 50,000 | $15 | $750 |
| 5,000 | 250,000 | $15 | $3,750 |
| 10,000 | 500,000 | $15 | $7,500 |

**Note:** Actual earnings depend on traffic quality, content relevance, user engagement, and market conditions.

---

## Best Practices

### Do's ✅

- ✅ Create high-quality, original content
- ✅ Optimize for mobile devices
- ✅ Use descriptive titles and meta tags
- ✅ Include relevant keywords naturally
- ✅ Monitor performance regularly
- ✅ Test different ad placements
- ✅ Improve page speed
- ✅ Build backlinks
- ✅ Engage with users
- ✅ Update content regularly

### Don'ts ❌

- ❌ Click your own ads
- ❌ Encourage clicks on ads
- ❌ Use misleading content
- ❌ Include adult content
- ❌ Use copyrighted material
- ❌ Include malware or viruses
- ❌ Hide ads or mislead users
- ❌ Use auto-playing media
- ❌ Overload with ads
- ❌ Violate AdSense policies

---

## Support & Resources

### Google AdSense Help

- [AdSense Help Center](https://support.google.com/adsense)
- [AdSense Policies](https://support.google.com/adsense/answer/48182)
- [Best Practices](https://support.google.com/adsense/answer/7666220)
- [Troubleshooting](https://support.google.com/adsense/answer/10162)

### Deployment Help

- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com)
- [GitHub Pages Documentation](https://pages.github.com)
- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)

### Optimization Resources

- [Google Search Console](https://search.google.com/search-console)
- [Google Analytics](https://analytics.google.com)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [PageSpeed Insights](https://pagespeed.web.dev)

---

## Checklist: From Development to Revenue

- [ ] Application built and tested
- [ ] Domain registered and DNS configured
- [ ] HTTPS certificate installed
- [ ] Application deployed to custom domain
- [ ] Google AdSense account created
- [ ] Website submitted for AdSense review
- [ ] AdSense approval received
- [ ] Publisher ID obtained
- [ ] Ad units created (5 units)
- [ ] Slot IDs updated in code
- [ ] Environment variables configured
- [ ] HTML template updated
- [ ] Application rebuilt and deployed
- [ ] Ads verified on website
- [ ] AdSense reports monitored
- [ ] Performance optimizations implemented
- [ ] Revenue tracking set up
- [ ] Analytics configured
- [ ] Traffic optimization started
- [ ] Revenue goals established

---

## Next Steps

1. **Deploy to custom domain** (if not already done)
2. **Create Google AdSense account**
3. **Wait for approval** (24-48 hours)
4. **Configure application** with Publisher ID and slot IDs
5. **Rebuild and deploy**
6. **Monitor performance** in AdSense dashboard
7. **Optimize for revenue** based on metrics

---

## Questions?

Refer to:
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Code documentation
- [GOOGLE_ADS_SETUP.md](./GOOGLE_ADS_SETUP.md) — Ad setup guide
- [README.md](./README.md) — Project overview

