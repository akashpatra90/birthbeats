# Code Quality & Best Practices

## Privacy & Data Security

### Core Principles

**Data Minimization**: The application collects and stores only essential contraction data. No personally identifiable information (names, emails, phone numbers) is collected or stored. All data remains on the user's device in browser localStorage.

**Local-First Storage**: All user data is stored exclusively in browser localStorage. No data is transmitted to external servers or third-party services. This ensures complete user privacy and data ownership.

**Secure Token Generation**: Session sharing uses cryptographically random 8-character tokens that expire after 24 hours. Session IDs are never exposed in URLs or shareable links, only the tokens are shared.

### Implementation Details

**localStorage Security**

The application implements several security measures for localStorage:

1. Data is stored in JSON format with proper escaping
2. Corrupted data is detected and recovered gracefully
3. Storage quota errors are handled without data loss
4. All sensitive operations include error handling

**Session Token Management**

Share tokens follow these security practices:

1. Tokens are generated using `Math.random()` with sufficient entropy
2. Each token is unique and expires after 24 hours
3. Expired tokens are automatically cleaned up
4. Token-to-session mapping is maintained separately from session data

**Input Validation**

All user inputs and external data are validated:

1. CSV exports escape special characters to prevent injection
2. PDF generation sanitizes HTML to prevent script injection
3. Share tokens are validated before processing
4. Session IDs are checked for valid format

### Privacy Compliance

The application respects user privacy through:

1. **No Tracking**: No analytics, cookies, or tracking pixels
2. **No Data Collection**: No health data is collected beyond what user enters
3. **User Control**: Users can clear all data at any time
4. **Transparent Storage**: All data storage is visible in browser dev tools

## Code Organization

### Directory Structure

```
client/src/
├── components/        # React UI components
│   ├── ui/           # shadcn/ui components
│   ├── Timer.tsx     # Main timer component
│   ├── History.tsx   # Contraction history display
│   └── ...
├── hooks/            # Custom React hooks
│   ├── useContractionHistory.ts
│   ├── useSessionSharing.ts
│   ├── useAudioAlerts.ts
│   └── useStatisticalDatabase.ts
├── lib/              # Utility functions
│   └── exportUtils.ts
├── pages/            # Page components
├── contexts/         # React contexts
└── __tests__/        # Test files
```

### Hook Design Patterns

All custom hooks follow consistent patterns:

1. **Initialization**: Load from localStorage on mount
2. **State Management**: Use useState for local state
3. **Persistence**: Save to localStorage on state changes
4. **Error Handling**: Graceful degradation on errors
5. **Cleanup**: Proper cleanup in useEffect

### Component Patterns

React components follow these patterns:

1. **Functional Components**: All components use React hooks
2. **Props Validation**: TypeScript interfaces for all props
3. **Error Boundaries**: ErrorBoundary wraps the app
4. **Accessibility**: Semantic HTML and ARIA attributes

## Error Handling

### Strategy

The application implements comprehensive error handling:

1. **Try-Catch Blocks**: Risky operations are wrapped
2. **Fallbacks**: Graceful degradation when features unavailable
3. **User Feedback**: Toast notifications for errors
4. **Logging**: Errors logged to console (not sent anywhere)

### Common Error Scenarios

**localStorage Errors**

When localStorage is unavailable or full:
- App continues to function with in-memory data
- User is notified of storage issues
- Data is not lost when storage becomes available

**Audio Context Errors**

When audio context fails:
- Alert system degrades gracefully
- App continues to function normally
- User can still track contractions

**Data Corruption**

When stored data is corrupted:
- Corrupted data is detected
- Fresh data structure is initialized
- User is informed of the reset

## Performance Optimization

### Memory Management

1. **useCallback**: Event handlers are memoized
2. **useMemo**: Expensive calculations are cached
3. **Cleanup**: useEffect cleanup prevents memory leaks
4. **Lazy Loading**: Components load on demand

### Data Structures

1. **Efficient Queries**: O(n) searches are acceptable for small datasets
2. **Aggregation**: Statistics are calculated on-demand
3. **Pagination**: History can be paginated if needed
4. **Indexing**: Session history uses array indices

## Testing Standards

### Coverage Requirements

1. **Unit Tests**: All hooks have comprehensive tests
2. **Integration Tests**: Component interactions are tested
3. **Privacy Tests**: Data security is validated
4. **Error Tests**: Error scenarios are covered

### Test Organization

Tests are organized by:

1. **Functionality**: What the code should do
2. **Edge Cases**: Boundary conditions and errors
3. **Privacy**: Data security and validation
4. **Integration**: How components work together

## Accessibility

### Standards Compliance

The application follows WCAG 2.1 guidelines:

1. **Semantic HTML**: Proper heading hierarchy and landmarks
2. **Color Contrast**: Text meets minimum contrast ratios
3. **Keyboard Navigation**: All features accessible via keyboard
4. **Screen Readers**: ARIA labels for interactive elements

### Accessible Components

1. **Buttons**: Proper focus states and labels
2. **Forms**: Associated labels and error messages
3. **Dialogs**: Proper focus management and escape key
4. **Icons**: Text alternatives for icon-only buttons

## Browser Compatibility

### Supported Browsers

1. **Chrome/Edge**: Latest 2 versions
2. **Firefox**: Latest 2 versions
3. **Safari**: Latest 2 versions
4. **Mobile**: iOS Safari 12+, Chrome Android

### Polyfills

The application uses:

1. **Clipboard API**: Fallback to execCommand for older browsers
2. **AudioContext**: Graceful degradation if unavailable
3. **localStorage**: Required (no fallback)

## Deployment Considerations

### Build Optimization

1. **Code Splitting**: Components are lazy-loaded
2. **Tree Shaking**: Unused code is removed
3. **Minification**: Production builds are minified
4. **Source Maps**: Available for debugging

### Performance Metrics

Target performance metrics:

1. **First Contentful Paint**: < 1s
2. **Largest Contentful Paint**: < 2.5s
3. **Cumulative Layout Shift**: < 0.1
4. **Time to Interactive**: < 3.5s

## Maintenance Guidelines

### Code Review Checklist

Before merging changes:

1. Tests pass and coverage maintained
2. Privacy implications reviewed
3. Error handling is comprehensive
4. Performance impact assessed
5. Accessibility standards met
6. Documentation updated

### Refactoring Guidelines

When refactoring code:

1. Tests should pass before and after
2. No behavioral changes
3. Improve readability and maintainability
4. Update documentation
5. Consider performance impact

## Security Checklist

- [ ] No sensitive data in logs
- [ ] Input validation on all data
- [ ] Error messages don't expose internals
- [ ] localStorage data is properly escaped
- [ ] No XSS vulnerabilities
- [ ] No CSV injection vulnerabilities
- [ ] Tokens are properly generated
- [ ] Expired data is cleaned up
- [ ] Storage errors are handled
- [ ] User data can be cleared

## Future Improvements

### Planned Enhancements

1. **IndexedDB**: For larger datasets
2. **Service Worker**: Offline support
3. **End-to-End Encryption**: For shared sessions
4. **Analytics**: Optional, privacy-respecting analytics
5. **Multi-Device Sync**: Optional cloud sync

### Deprecation Policy

When deprecating features:

1. Announce 2 versions in advance
2. Provide migration path
3. Log warnings in console
4. Remove in major version bump
