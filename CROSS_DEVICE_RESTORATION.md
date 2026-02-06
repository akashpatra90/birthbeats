# Cross-Device Session Restoration

## Overview

The Contraction Timer now supports seamless cross-device session restoration. Users can export their contraction history and statistics from one device and restore them on another device without requiring any user accounts or cloud storage.

## How It Works

### Data Encoding

Session data is encoded using base64 compression and embedded directly into the URL. This approach ensures:

- **No server dependency** — All data is self-contained in the URL
- **Privacy-first** — Data never leaves the user's device until they share it
- **Offline capable** — Works completely offline
- **Device agnostic** — Can be shared across any devices with a web browser

### Sharing Flow

1. **Generate Share Link** — User clicks "Export for Another Device" in the Share dialog
2. **Encode Data** — Session data (contractions, statistics, metadata) is base64-encoded
3. **Generate URL** — A shareable URL is created with the encoded data as a query parameter
4. **Generate QR Code** — A QR code is generated for easy scanning
5. **Share** — User shares the URL or QR code with another device
6. **Restore** — When the link is opened on another device, data is automatically detected and restored

### Restoration Flow

1. **URL Detection** — App checks for `restore` query parameter on page load
2. **Data Extraction** — Encoded data is decoded from base64
3. **Validation** — Data structure is validated
4. **Merge** — Restored data is merged with any existing local data
5. **Persist** — Merged data is saved to localStorage
6. **Cleanup** — Restore parameter is removed from URL

## Technical Implementation

### useSessionRestore Hook

Located in `client/src/hooks/useSessionRestore.ts`

**Key Functions:**

- `createRestorableSession(stats)` — Creates a shareable URL with encoded session data
- `generateRestoreQRCode(url)` — Generates a QR code URL for easy sharing
- `getRestoreData()` — Retrieves decoded session data from URL
- `clearRestoreData()` — Clears restore data and URL parameters

**Data Encoding:**

```typescript
// Session data is encoded as base64
const json = JSON.stringify(sessionData);
const encoded = btoa(json); // Browser's built-in base64 encoding
const restoreUrl = `${baseUrl}?restore=${encoded}`;
```

**Data Decoding:**

```typescript
// On the receiving device
const encoded = new URLSearchParams(window.location.search).get('restore');
const json = atob(encoded); // Browser's built-in base64 decoding
const sessionData = JSON.parse(json);
```

### SessionRestore Component

Located in `client/src/components/SessionRestore.tsx`

Handles the restoration UI:

- Detects restore tokens in URL
- Displays a confirmation dialog with session summary
- Merges restored data with local data
- Shows success/error messages
- Cleans up URL after restoration

### Data Merging

When restoring on a device with existing data:

1. **Combine Sessions** — Merge session histories from both sources
2. **Recalculate Stats** — Recompute cumulative statistics
3. **Deduplicate** — Avoid counting the same contractions twice
4. **Preserve Order** — Maintain chronological order of contractions

## URL Structure

```
https://contraction-timer.example.com?restore=eyJ2ZXJzaW9uIjoxLCJleHBvcnRlZEF0IjoiMjAyNi0wMi0wNlQwODo1NzoyMC4wOTBaIiwiY3VtdWxhdGl2ZVN0YXRzIjp7InRvdGFsU2Vzc2lvbnMiOjEsInRvdGFsQ29udHJhY3Rpb25zIjoyLCJvdmVyYWxsQXZlcmFnZUR1cmF0aW9uIjoxMi41LCJsb25nZXN0Q29udHJhY3Rpb24iOjEzLCJzaG9ydGVzdENvbnRyYWN0aW9uIjoxMiwic2Vzc2lvbkhpc3RvcnkiOlt7InNlc3Npb25JZCI6InRlc3Qtc2Vzc2lvbi0xIiwiY3JlYXRlZEF0IjoiMjAyNi0wMi0wNlQwODo1NzoyMC4wOTBaIiwiY29udHJhY3Rpb25zIjpbeyJkdXJhdGlvbiI6MTIsInRpbWVzdGFtcCI6IjIwMjYtMDItMDZUMDg6NTc6MjAuMDkwWiJ9LHsiZHVyYXRpb24iOjEzLCJ0aW1lc3RhbXAiOiIyMDI2LTAyLTA2VDA4OjU3OjIwLjA5MFoifV0sInN0YXRzIjp7InRvdGFsIjoyLCJhdmVyYWdlRHVyYXRpb24iOjEyLjUsImZyZXF1ZW5jeSI6Mjc3fX1dfX0=
```

- **Base URL** — Application domain
- **Query Parameter** — `restore=<base64-encoded-data>`

## Data Structure

### ShareableSessionData

```typescript
interface ShareableSessionData {
  version: number;  // Data format version for future compatibility
  exportedAt: string;  // ISO timestamp of export
  cumulativeStats: CumulativeStats;  // Session statistics and history
}
```

### CumulativeStats

```typescript
interface CumulativeStats {
  totalSessions: number;
  totalContractions: number;
  overallAverageDuration: number;
  longestContraction: number;
  shortestContraction: number;
  sessionHistory: SessionRecord[];
}
```

## Testing

Comprehensive tests are located in `client/src/__tests__/hooks/useSessionRestore.test.ts`

**Test Coverage:**

- ✅ Data encoding/decoding with base64
- ✅ QR code URL generation
- ✅ Cross-device restoration detection
- ✅ Invalid data handling
- ✅ Data integrity preservation
- ✅ Large dataset handling (100+ contractions)
- ✅ Special character encoding
- ✅ URL parameter parsing

**Run Tests:**

```bash
pnpm vitest run client/src/__tests__/hooks/useSessionRestore.test.ts
```

## Security & Privacy

### No Data Transmission

- Data is **never** sent to external servers
- Data remains on-device until explicitly shared
- Shared URLs contain all necessary data (self-contained)
- No tracking or analytics on shared links

### Data Validation

- Incoming data is validated before processing
- Invalid data is rejected with user-friendly error messages
- Malformed base64 is caught and handled gracefully

### URL Safety

- URLs can be long (especially with large datasets)
- URLs are safe to share via email, messaging, QR codes
- URLs expire naturally (no server-side expiration needed)
- Users can manually revoke by not sharing the URL

## Limitations & Considerations

### URL Length

- Modern browsers support URLs up to ~2000 characters
- Base64 encoding increases data size by ~33%
- A dataset with 100 contractions typically results in a 2-3KB URL
- Users with very large datasets (1000+ contractions) may exceed URL limits

### Browser Compatibility

- Requires modern browser with `btoa()` and `atob()` support
- Works on all modern browsers (Chrome, Firefox, Safari, Edge)
- Works on mobile browsers (iOS Safari, Chrome Mobile, etc.)

### Data Freshness

- Shared URLs contain a snapshot of data at export time
- New contractions added after export won't be included
- Users must re-export to share updated data

## Future Enhancements

### Potential Improvements

1. **Compression** — Use LZ-string or similar to reduce URL length
2. **Encryption** — Add optional password protection for sensitive data
3. **Expiration** — Add optional time-based expiration (e.g., link valid for 24 hours)
4. **Analytics** — Track restoration events for UX improvement
5. **Cloud Sync** — Optional cloud backup for users who want it
6. **Partial Restore** — Allow users to select which sessions to restore

## Troubleshooting

### "Invalid restore link" Error

- The URL may have been corrupted during transmission
- Try regenerating the share link
- Ensure the full URL is being shared (not truncated)

### Data Not Appearing After Restore

- Check browser console for errors
- Verify localStorage is enabled
- Try a hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
- Check that the restore URL contains the `restore` parameter

### URL Too Long

- The dataset is very large
- Try exporting only recent sessions
- Consider clearing old data and starting fresh

## Examples

### Sharing Between Devices

1. **Device A (iPhone):**
   - Open Contraction Timer
   - Click "Share" → "Cross-Device" tab
   - Click "Export for Another Device"
   - Scan QR code with Device B

2. **Device B (Laptop):**
   - Open the scanned link
   - Restoration dialog appears
   - Click "Restore Session"
   - Data is now available on Device B

### Sharing with Healthcare Provider

1. **Generate Share Link** on device
2. **Copy Link** to clipboard
3. **Email Link** to healthcare provider
4. **Provider Opens Link** in their browser
5. **Provider Sees Real-Time Data** as you add contractions (if using Real-Time View)

## References

- [MDN: btoa() - Base64 Encoding](https://developer.mozilla.org/en-US/docs/Web/API/btoa)
- [MDN: atob() - Base64 Decoding](https://developer.mozilla.org/en-US/docs/Web/API/atob)
- [URL Length Limits](https://stackoverflow.com/questions/417142/what-is-the-maximum-length-of-a-url-in-different-browsers)
