# Testing Documentation

## Overview

The Contraction Timer application includes comprehensive unit and integration tests covering all core functionality, with special emphasis on privacy, data security, and error handling.

## Test Suite Structure

### Test Files

1. **`client/src/__tests__/hooks/useContractionHistory.test.ts`** (21 tests)
   - Initialization and localStorage loading
   - Adding, removing, and clearing contractions
   - Statistics calculation (total, average, frequency)
   - Data persistence across sessions
   - Privacy and data security validation

2. **`client/src/__tests__/hooks/useSessionSharing.test.ts`** (18 tests)
   - Shareable link creation and token generation
   - Session ID retrieval from tokens
   - Clipboard operations
   - Share link revocation
   - QR code generation and URL encoding
   - Privacy validation and XSS prevention

3. **`client/src/__tests__/hooks/useAudioAlerts.test.ts`** (24 tests)
   - Alert settings initialization and persistence
   - Audio context creation and error handling
   - Duration and frequency threshold checking
   - Medical threshold validation
   - Privacy and data security in audio operations

4. **`client/src/__tests__/hooks/useStatisticalDatabase.test.ts`** (28 tests)
   - Session initialization and ID generation
   - Recording sessions with contractions
   - Session retrieval and data aggregation
   - Cumulative statistics calculation
   - Data clearing and reset functionality
   - Privacy validation and storage security

5. **`client/src/__tests__/lib/exportUtils.test.ts`** (25 tests)
   - CSV export formatting and validation
   - PDF content generation
   - Duration formatting and calculation
   - Data ordering and presentation
   - CSV injection prevention
   - HTML injection prevention

## Running Tests

### Run All Tests
```bash
pnpm vitest run
```

### Run Tests in Watch Mode
```bash
pnpm vitest watch
```

### Run Specific Test File
```bash
pnpm vitest run client/src/__tests__/hooks/useContractionHistory.test.ts
```

### Run Tests with UI
```bash
pnpm vitest --ui
```

### Generate Coverage Report
```bash
pnpm vitest run --coverage
```

## Test Statistics

- **Total Test Files**: 5
- **Total Tests**: 116+
- **Coverage Areas**: Hooks, utilities, privacy, security, error handling

## Privacy & Security Testing

### Data Privacy Tests

All hooks include tests verifying:

1. **No Sensitive Data Exposure**
   - Console logs don't expose personal data
   - localStorage only contains necessary data
   - No raw timestamps that could identify users

2. **Input Validation**
   - XSS prevention (HTML/script injection)
   - CSV injection prevention
   - Invalid token format rejection

3. **Storage Security**
   - Graceful handling of localStorage access errors
   - Quota exceeded error handling
   - Corrupted data recovery

4. **Token-Based Access**
   - Share tokens don't expose session IDs
   - Tokens expire after 24 hours
   - Expired tokens are automatically removed

### Security Best Practices Implemented

1. **localStorage Usage**
   - Data is stored locally only (no server transmission)
   - Sensitive data is not logged
   - Storage errors are handled gracefully

2. **Session Sharing**
   - Uses random 8-character tokens
   - Tokens expire after 24 hours
   - Session IDs are not exposed in URLs

3. **Audio Alerts**
   - Audio context errors don't crash the app
   - No sensitive data in audio operations
   - Volume and threshold validation

4. **Data Export**
   - CSV and PDF exports include only necessary data
   - Special characters are properly escaped
   - HTML content is safely rendered

## Code Quality Standards

### Followed Best Practices

1. **Error Handling**
   - Try-catch blocks for risky operations
   - Graceful fallbacks for missing APIs
   - User-friendly error messages

2. **Type Safety**
   - Full TypeScript coverage
   - Interface definitions for all data structures
   - Type validation in tests

3. **React Patterns**
   - Proper use of hooks (useState, useEffect, useCallback)
   - Dependency array optimization
   - Memory leak prevention

4. **Testing Patterns**
   - Comprehensive test coverage
   - Edge case handling
   - Mocking external dependencies

## Key Test Scenarios

### Contraction History

- Empty state handling
- Adding single and multiple contractions
- Removing specific contractions
- Clearing all history
- Statistics calculation
- localStorage persistence
- Corrupted data recovery

### Session Sharing

- Creating shareable links with tokens
- QR code generation
- Token expiration
- Clipboard operations
- Link revocation
- XSS prevention

### Audio Alerts

- Default settings initialization
- Duration threshold alerts
- Frequency threshold alerts
- Audio context error handling
- Settings persistence
- Medical threshold validation

### Statistical Database

- Session recording
- Cumulative statistics
- Session history tracking
- Data persistence
- New session creation
- Complete data clearing

### Export Utilities

- CSV format validation
- PDF content generation
- Duration formatting
- Data ordering
- Special character handling
- Large dataset handling

## Continuous Integration

### Recommended CI Configuration

```yaml
test:
  script:
    - pnpm install
    - pnpm vitest run --coverage
  coverage: '/Coverage: \d+\.\d+%/'
```

## Troubleshooting

### Common Issues

1. **Tests timeout**
   - Increase timeout in vitest.config.ts
   - Check for infinite loops in hooks

2. **localStorage errors**
   - Clear browser storage before running tests
   - Check for quota exceeded errors

3. **Audio context errors**
   - Tests mock AudioContext
   - Check browser compatibility

## Future Improvements

1. **E2E Testing**
   - Add Playwright/Cypress tests
   - Test full user workflows
   - Cross-browser testing

2. **Performance Testing**
   - Benchmark contraction calculations
   - Test with large datasets
   - Memory leak detection

3. **Accessibility Testing**
   - ARIA attribute validation
   - Keyboard navigation testing
   - Screen reader compatibility

## Contributing

When adding new features:

1. Write tests first (TDD approach)
2. Ensure 100% test coverage for new code
3. Test privacy and security implications
4. Update this documentation
5. Run full test suite before committing

## References

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [OWASP Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
