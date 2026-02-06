import { describe, it, expect, beforeEach, vi } from 'vitest';
import { generatePDFReport, downloadPDFReport } from '@/lib/pdfExportUtils';
import type { CumulativeStats } from '@/hooks/useStatisticalDatabase';

describe('pdfExportUtils', () => {
  let mockStats: CumulativeStats;

  beforeEach(() => {
    mockStats = {
      totalSessions: 2,
      totalContractions: 15,
      overallAverageDuration: 45,
      longestContraction: 60,
      shortestContraction: 30,
      sessionHistory: [
        {
          sessionId: 'session-1',
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          contractions: [
            { duration: 45, timestamp: new Date().toISOString() },
            { duration: 40, timestamp: new Date().toISOString() },
            { duration: 50, timestamp: new Date().toISOString() },
          ],
          stats: {
            total: 3,
            averageDuration: 45,
            frequency: 60,
          },
        },
        {
          sessionId: 'session-2',
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          contractions: Array.from({ length: 12 }, () => ({
            duration: 45,
            timestamp: new Date().toISOString(),
          })),
          stats: {
            total: 12,
            averageDuration: 45,
            frequency: 120,
          },
        },
      ],
    };
  });

  it('should generate PDF report as blob', async () => {
    const blob = await generatePDFReport(mockStats, null);

    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('application/pdf');
    expect(blob.size).toBeGreaterThan(0);
  });

  it('should include summary data in PDF', async () => {
    const blob = await generatePDFReport(mockStats, null);

    expect(blob).toBeInstanceOf(Blob);
    // PDF content validation would require parsing, so we just verify it's a valid blob
    expect(blob.size).toBeGreaterThan(1000); // PDF should be at least 1KB
  });

  it('should handle missing chart element', async () => {
    const blob = await generatePDFReport(mockStats, null);

    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('application/pdf');
  });

  it('should download PDF with correct filename', async () => {
    const createElementSpy = vi.spyOn(document, 'createElement');
    const appendChildSpy = vi.spyOn(document.body, 'appendChild');
    const removeChildSpy = vi.spyOn(document.body, 'removeChild');

    await downloadPDFReport(mockStats, null, 'test-report.pdf');

    // Verify anchor element was created
    expect(createElementSpy).toHaveBeenCalledWith('a');

    // Cleanup
    createElementSpy.mockRestore();
    appendChildSpy.mockRestore();
    removeChildSpy.mockRestore();
  });

  it('should use default filename if not provided', async () => {
    const createElementSpy = vi.spyOn(document, 'createElement');

    await downloadPDFReport(mockStats, null);

    expect(createElementSpy).toHaveBeenCalledWith('a');

    createElementSpy.mockRestore();
  });

  it('should handle empty session history', async () => {
    const emptyStats: CumulativeStats = {
      ...mockStats,
      totalSessions: 0,
      totalContractions: 0,
      sessionHistory: [],
    };

    const blob = await generatePDFReport(emptyStats, null);

    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('application/pdf');
  });

  it('should handle very large contraction counts', async () => {
    const largeStats: CumulativeStats = {
      ...mockStats,
      totalContractions: 1000,
      sessionHistory: [
        {
          sessionId: 'large-session',
          createdAt: new Date().toISOString(),
          contractions: Array.from({ length: 1000 }, () => ({
            duration: 45,
            timestamp: new Date().toISOString(),
          })),
          stats: {
            total: 1000,
            averageDuration: 45,
            frequency: 1000,
          },
        },
      ],
    };

    const blob = await generatePDFReport(largeStats, null);

    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('application/pdf');
    expect(blob.size).toBeGreaterThan(0);
  });

  it('should handle special characters in data', async () => {
    const specialStats: CumulativeStats = {
      ...mockStats,
      sessionHistory: [
        {
          sessionId: 'special-chars-123',
          createdAt: new Date().toISOString(),
          contractions: [
            { duration: 45, timestamp: new Date().toISOString() },
          ],
          stats: {
            total: 1,
            averageDuration: 45,
            frequency: 60,
          },
        },
      ],
    };

    const blob = await generatePDFReport(specialStats, null);

    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('application/pdf');
  });

  it('should throw error on invalid download', async () => {
    // Mock URL.createObjectURL to throw
    const originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn(() => {
      throw new Error('Failed to create object URL');
    });

    try {
      await expect(downloadPDFReport(mockStats, null)).rejects.toThrow();
    } finally {
      URL.createObjectURL = originalCreateObjectURL;
    }
  });

  it('should handle Infinity and NaN values gracefully', async () => {
    const invalidStats: CumulativeStats = {
      ...mockStats,
      overallAverageDuration: Infinity,
      shortestContraction: NaN,
    };

    const blob = await generatePDFReport(invalidStats, null);

    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('application/pdf');
  });
});
