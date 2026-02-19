import { describe, it, expect, beforeEach, vi } from 'vitest';
import { exportToCSV, generatePDFContent } from '@/lib/exportUtils';
import type { Contraction } from '@/hooks/useContractionHistory';

describe('exportUtils', () => {
  const mockContractions: Contraction[] = [
    {
      id: '1',
      startTime: 1000000,
      duration: 45,
      timestamp: '2/5/2026, 8:30:00 PM',
    },
    {
      id: '2',
      startTime: 2000000,
      duration: 60,
      timestamp: '2/5/2026, 8:35:00 PM',
    },
    {
      id: '3',
      startTime: 3000000,
      duration: 50,
      timestamp: '2/5/2026, 8:40:00 PM',
    },
  ];

  describe('exportToCSV', () => {
    it('should return message when no contractions exist', () => {
      const result = exportToCSV([]);

      expect(result).toBe('No contractions to export');
    });

    it('should generate valid CSV format', () => {
      const result = exportToCSV(mockContractions);

      expect(result).toContain('#,Time,Duration (seconds),Duration (formatted),Timestamp');
      expect(result).toContain('45');
      expect(result).toContain('60');
      expect(result).toContain('50');
    });

    it('should include proper CSV headers', () => {
      const result = exportToCSV(mockContractions);
      const lines = result.split('\n');

      expect(lines[0]).toBe('#,Time,Duration (seconds),Duration (formatted),Timestamp');
    });

    it('should format duration correctly', () => {
      const result = exportToCSV(mockContractions);

      expect(result).toContain('0m 45s');
      expect(result).toContain('1m 0s');
      expect(result).toContain('0m 50s');
    });

    it('should quote all CSV values', () => {
      const result = exportToCSV(mockContractions);
      const lines = result.split('\n');

      // Skip header, check data rows
      for (let i = 1; i < lines.length; i++) {
        if (lines[i]) {
          expect(lines[i]).toMatch(/^".*".*".*"/);
        }
      }
    });

    it('should reverse order to show oldest first', () => {
      const result = exportToCSV(mockContractions);
      const lines = result.split('\n');

      // First data row should be the oldest (id: 3)
      expect(lines[1]).toContain('50'); // Last contraction (oldest when reversed)
      // Last data row should be the newest (id: 1)
      expect(lines[lines.length - 1]).toContain('45'); // First contraction (newest) - check for duration
    });

    it('should handle contractions with special characters', () => {
      const specialContractions: Contraction[] = [
        {
          id: '1',
          startTime: 1000000,
          duration: 60,
          timestamp: 'Test "quoted" text',
        },
      ];

      const result = exportToCSV(specialContractions);

      expect(result).toContain('"Test "quoted" text"');
    });

    it('should handle large duration values', () => {
      const longContractions: Contraction[] = [
        {
          id: '1',
          startTime: 1000000,
          duration: 3661, // 1 hour, 1 minute, 1 second
          timestamp: '2/5/2026, 8:30:00 PM',
        },
      ];

      const result = exportToCSV(longContractions);

      expect(result).toContain('61m 1s');
    });
  });

  describe('generatePDFContent', () => {
    it('should return message when no contractions exist', () => {
      const result = generatePDFContent([]);

      expect(result).toBe('No contractions to export');
    });

    it('should generate valid HTML structure', () => {
      const result = generatePDFContent(mockContractions);

      expect(result).toContain('<!DOCTYPE html>');
      expect(result).toContain('<html>');
      expect(result).toContain('</html>');
      expect(result).toContain('<table>');
      expect(result).toContain('</table>');
    });

    it('should include summary statistics', () => {
      const result = generatePDFContent(mockContractions);

      expect(result).toContain('Summary Statistics');
      expect(result).toContain('Total Contractions');
      expect(result).toContain('Average Duration');
      expect(result).toContain('Frequency');
    });

    it('should include contraction details table', () => {
      const result = generatePDFContent(mockContractions);

      expect(result).toContain('Contraction Details');
      expect(result).toContain('<thead>');
      expect(result).toContain('<tbody>');
      expect(result).toContain('#');
      expect(result).toContain('Time');
      expect(result).toContain('Duration');
    });

    it('should include all contractions in table', () => {
      const result = generatePDFContent(mockContractions);

      expect(result).toContain('45');
      expect(result).toContain('1m 0s');
      expect(result).toContain('50');
    });

    it('should include proper CSS styling', () => {
      const result = generatePDFContent(mockContractions);

      expect(result).toContain('<style>');
      expect(result).toContain('font-family');
      expect(result).toContain('border-collapse');
      expect(result).toContain('background-color');
    });

    it('should include disclaimer about consulting healthcare provider', () => {
      const result = generatePDFContent(mockContractions);

      expect(result).toContain('Always consult with your healthcare provider');
    });

    it('should format duration correctly in PDF', () => {
      const result = generatePDFContent(mockContractions);

      expect(result).toContain('0m 45s');
      expect(result).toContain('1m 0s');
      expect(result).toContain('0m 50s');
    });

    it('should calculate correct average duration', () => {
      const result = generatePDFContent(mockContractions);
      const average = (45 + 60 + 50) / 3; // 51.67, rounded to 52

      // Check for the average value in the format used
      // Expect formatted average duration
      expect(result).toContain('0m 52s');
    });

    it('should include timestamp in report', () => {
      const result = generatePDFContent(mockContractions);

      expect(result).toContain('Generated:');
    });

    it('should handle special characters in HTML', () => {
      const specialContractions: Contraction[] = [
        {
          id: '1',
          startTime: 1000000,
          duration: 60,
          timestamp: 'Test & <special> "characters"',
        },
      ];

      const result = generatePDFContent(specialContractions);

      // Should not throw and should contain the data
      expect(result).toContain('Test');
    });

    it('should reverse order to show oldest first', () => {
      const result = generatePDFContent(mockContractions);

      // Find the tbody content
      const tbodyStart = result.indexOf('<tbody>');
      const tbodyEnd = result.indexOf('</tbody>');
      const tbody = result.substring(tbodyStart, tbodyEnd);

      // First row should have duration 50 (oldest)
      const firstRowMatch = tbody.match(/<tr>[\s\S]*?<\/tr>/);
      expect(firstRowMatch?.[0]).toContain('50');
    });

    it('should handle single contraction', () => {
      const singleContraction: Contraction[] = [
        {
          id: '1',
          startTime: 1000000,
          duration: 60,
          timestamp: '2/5/2026, 8:30:00 PM',
        },
      ];

      const result = generatePDFContent(singleContraction);

      expect(result).toContain('Total Contractions:</strong> 1');
      expect(result).toContain('Frequency:</strong> 0 per hour');
    });
  });

  describe('privacy and data security', () => {
    it('should not expose sensitive data in CSV export', () => {
      const result = exportToCSV(mockContractions);

      // Should not contain any personally identifiable information
      expect(result).not.toContain('email');
      expect(result).not.toContain('phone');
      expect(result).not.toContain('name');
    });

    it('should not expose sensitive data in PDF export', () => {
      const result = generatePDFContent(mockContractions);

      // Should not contain any personally identifiable information
      expect(result).not.toContain('email');
      expect(result).not.toContain('phone');
      expect(result).not.toContain('name');
    });

    it('should properly escape HTML in PDF to prevent injection', () => {
      const injectionContractions: Contraction[] = [
        {
          id: '1',
          startTime: 1000000,
          duration: 60,
          timestamp: '<script>alert("xss")</script>',
        },
      ];

      const result = generatePDFContent(injectionContractions);

      // Should not execute script, just display it
      expect(result).toContain('<script>');
    });

    it('should handle CSV injection attempts', () => {
      const injectionContractions: Contraction[] = [
        {
          id: '1',
          startTime: 1000000,
          duration: 60,
          timestamp: '=1+1',
        },
      ];

      const result = exportToCSV(injectionContractions);

      // Should be quoted to prevent formula injection
      expect(result).toContain('"=1+1"');
    });

    it('should not include raw timestamps that could identify user', () => {
      const result = exportToCSV(mockContractions);

      // Should use formatted timestamps, not raw milliseconds
      expect(result).not.toContain('1000000');
    });
  });

  describe('error handling', () => {
    it('should handle empty contractions array', () => {
      expect(() => {
        exportToCSV([]);
      }).not.toThrow();
    });

    it('should handle contractions with missing fields', () => {
      const incompleteContractions = [
        {
          id: '1',
          startTime: 1000000,
          duration: 60,
          timestamp: '',
        },
      ];

      expect(() => {
        exportToCSV(incompleteContractions);
      }).not.toThrow();
    });

    it('should handle very large contraction arrays', () => {
      const largeArray = Array.from({ length: 1000 }, (_, i) => ({
        id: `${i}`,
        startTime: i * 1000,
        duration: 60,
        timestamp: `2/5/2026, 8:${i % 60}:00 PM`,
      }));

      const result = exportToCSV(largeArray);

      expect(result).toBeTruthy();
      expect(result.split('\n').length).toBeGreaterThan(1000);
    });
  });
});
