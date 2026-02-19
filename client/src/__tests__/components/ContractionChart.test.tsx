import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ContractionChart } from '@/components/ContractionChart';
import type { CumulativeStats } from '@/hooks/useStatisticalDatabase';

describe('ContractionChart', () => {
  it('should render without crashing', () => {
    const { container } = render(<ContractionChart stats={null} />);
    expect(container).toBeTruthy();
  });

  it('should display empty state when stats is null', () => {
    const { container } = render(<ContractionChart stats={null} />);
    const text = container.textContent;
    expect(text).toContain('Not enough data to display pattern chart');
  });

  it('should display empty state when no sessions', () => {
    const stats: CumulativeStats = {
      totalSessions: 0,
      totalContractions: 0,
      overallAverageDuration: 0,
      longestContraction: 0,
      shortestContraction: Infinity,
      overallFrequency: 0,
      sessionHistory: [],
    };

    const { container } = render(<ContractionChart stats={stats} />);
    const text = container.textContent;
    expect(text).toContain('Not enough data to display pattern chart');
  });

  it('should render chart when data is available', () => {
    const now = new Date();
    const sessionTime = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    const stats: CumulativeStats = {
      totalSessions: 1,
      totalContractions: 5,
      overallAverageDuration: 45,
      longestContraction: 60,
      shortestContraction: 30,
      overallFrequency: 75,
      sessionHistory: [
        {
          sessionId: 'test-1',
          createdAt: sessionTime.toISOString(),
          updatedAt: new Date().toISOString(),
          contractions: [
            { duration: 45, timestamp: new Date(sessionTime.getTime()).toISOString() },
            { duration: 50, timestamp: new Date(sessionTime.getTime() + 10 * 60 * 1000).toISOString() },
            { duration: 40, timestamp: new Date(sessionTime.getTime() + 20 * 60 * 1000).toISOString() },
            { duration: 45, timestamp: new Date(sessionTime.getTime() + 30 * 60 * 1000).toISOString() },
            { duration: 50, timestamp: new Date(sessionTime.getTime() + 40 * 60 * 1000).toISOString() },
          ],
          stats: {
            total: 5,
            averageDuration: 46,
            minDuration: 40,
            maxDuration: 50,
            frequency: 75,
          },
        },
      ],
    };

    const { container } = render(<ContractionChart stats={stats} />);
    expect(container.querySelector('svg')).toBeTruthy();
  });

  it('should display labor phase information', () => {
    const now = new Date();
    const sessionTime = new Date(now.getTime() - 1 * 60 * 60 * 1000);

    const stats: CumulativeStats = {
      totalSessions: 1,
      totalContractions: 3,
      overallAverageDuration: 35,
      longestContraction: 40,
      shortestContraction: 30,
      overallFrequency: 18,
      sessionHistory: [
        {
          sessionId: 'test-1',
          createdAt: sessionTime.toISOString(),
          updatedAt: new Date().toISOString(),
          contractions: [
            { duration: 35, timestamp: new Date(sessionTime.getTime()).toISOString() },
            { duration: 35, timestamp: new Date(sessionTime.getTime() + 15 * 60 * 1000).toISOString() },
            { duration: 35, timestamp: new Date(sessionTime.getTime() + 30 * 60 * 1000).toISOString() },
          ],
          stats: {
            total: 3,
            averageDuration: 35,
            minDuration: 30,
            maxDuration: 40,
            frequency: 18,
          },
        },
      ],
    };

    const { container } = render(<ContractionChart stats={stats} />);
    const text = container.textContent;
    expect(text).toContain('Labor Phase');
  });

  it('should handle large datasets', () => {
    const now = new Date();
    const sessionTime = new Date(now.getTime() - 12 * 60 * 60 * 1000);

    const contractions = Array.from({ length: 100 }, (_, i) => ({
      duration: 45,
      timestamp: new Date(sessionTime.getTime() + i * 7 * 60 * 1000).toISOString(),
    }));

    const stats: CumulativeStats = {
      totalSessions: 1,
      totalContractions: 100,
      overallAverageDuration: 45,
      longestContraction: 60,
      shortestContraction: 30,
      overallFrequency: 500,
      sessionHistory: [
        {
          sessionId: 'test-1',
          createdAt: sessionTime.toISOString(),
          updatedAt: new Date().toISOString(),
          contractions,
          stats: {
            total: 100,
            averageDuration: 45,
            minDuration: 30,
            maxDuration: 60,
            frequency: 500,
          },
        },
      ],
    };

    const { container } = render(<ContractionChart stats={stats} />);
    expect(container.querySelector('svg')).toBeTruthy();
  });

  it('should be responsive', () => {
    const stats: CumulativeStats = {
      totalSessions: 1,
      totalContractions: 2,
      overallAverageDuration: 47.5,
      longestContraction: 50,
      shortestContraction: 45,
      overallFrequency: 60,
      sessionHistory: [
        {
          sessionId: 'test-1',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          contractions: [
            { duration: 45, timestamp: new Date().toISOString() },
            { duration: 50, timestamp: new Date().toISOString() },
          ],
          stats: {
            total: 2,
            averageDuration: 47.5,
            minDuration: 45,
            maxDuration: 50,
            frequency: 60,
          },
        },
      ],
    };

    const { container } = render(<ContractionChart stats={stats} />);
    const chartContainer = container.querySelector('.recharts-responsive-container');
    expect(chartContainer).toBeTruthy();
  });
});
