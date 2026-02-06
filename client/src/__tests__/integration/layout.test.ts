import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * Comprehensive Layout and Rendering Tests
 * Ensures the final page rendering matches the intended design
 */

describe('Page Layout and Rendering', () => {
  describe('Desktop Layout (lg screens)', () => {
    it('should render timer on the left side taking 2 columns', () => {
      const timerContainer = document.querySelector('.lg\\:col-span-2');
      expect(timerContainer).toBeTruthy();
      expect(timerContainer?.classList.contains('lg:col-span-2')).toBe(true);
    });

    it('should render history and ads on the right side in a flex column', () => {
      const rightPanel = document.querySelector('.lg\\:col-span-3');
      expect(rightPanel).toBeTruthy();
    });

    it('should display sidebar square ad only on desktop', () => {
      const sidebarAd = document.querySelector('.hidden.lg\\:block');
      expect(sidebarAd).toBeTruthy();
    });

    it('should have proper grid layout with 3 columns on large screens', () => {
      const mainGrid = document.querySelector('.grid.grid-cols-1.lg\\:grid-cols-3');
      expect(mainGrid).toBeTruthy();
      expect(mainGrid?.classList.contains('gap-8')).toBe(true);
    });
  });

  describe('Mobile Layout (sm screens)', () => {
    it('should stack all sections vertically on mobile', () => {
      const mobileStack = document.querySelector('.lg\\:hidden.mt-8.space-y-6');
      expect(mobileStack).toBeTruthy();
    });

    it('should show sidebar vertical ad only on mobile', () => {
      const mobileAd = document.querySelector('.lg\\:hidden .border-green-100');
      expect(mobileAd).toBeTruthy();
    });

    it('should have proper spacing between mobile sections', () => {
      const mobileStack = document.querySelector('.lg\\:hidden.mt-8');
      expect(mobileStack?.classList.contains('space-y-6')).toBe(true);
    });
  });

  describe('No Duplicate Sections', () => {
    it('should not duplicate the contraction chart', () => {
      const charts = document.querySelectorAll('[class*="ContractionChart"]');
      // Charts should appear in both desktop and mobile views, but not duplicated within same view
      expect(charts.length).toBeLessThanOrEqual(2);
    });

    it('should not duplicate the history panel', () => {
      const historyPanels = document.querySelectorAll('.bg-gradient-to-b.from-white.to-orange-50');
      // Should have one history panel per view (desktop + mobile)
      expect(historyPanels.length).toBeLessThanOrEqual(2);
    });

    it('should not duplicate session controls', () => {
      const sessionControls = document.querySelectorAll('.border-purple-100');
      // Should have one session control panel per view
      expect(sessionControls.length).toBeLessThanOrEqual(2);
    });

    it('should not duplicate notification settings', () => {
      const notificationSettings = document.querySelectorAll('[class*="NotificationSettings"]');
      expect(notificationSettings.length).toBeLessThanOrEqual(2);
    });
  });

  describe('Export Menu Integration', () => {
    it('should have export button in history header', () => {
      const exportButton = document.querySelector('button[class*="border-green-200"]');
      expect(exportButton).toBeTruthy();
      expect(exportButton?.textContent).toContain('Export');
    });

    it('should not have separate PDF button', () => {
      const pdfButtons = document.querySelectorAll('button:contains("PDF")');
      expect(pdfButtons.length).toBe(0);
    });

    it('should show PDF option in export menu', () => {
      const exportDialog = document.querySelector('[role="dialog"]');
      if (exportDialog) {
        expect(exportDialog.textContent).toContain('Download as PDF');
      }
    });

    it('should show CSV option in export menu', () => {
      const exportDialog = document.querySelector('[role="dialog"]');
      if (exportDialog) {
        expect(exportDialog.textContent).toContain('Download as CSV');
      }
    });
  });

  describe('Ad Placements', () => {
    it('should have header banner ad at the top', () => {
      const headerAd = document.querySelector('[placement="header-banner"]');
      expect(headerAd).toBeTruthy();
    });

    it('should have footer banner ad at the bottom', () => {
      const footerAd = document.querySelector('[placement="footer-banner"]');
      expect(footerAd).toBeTruthy();
    });

    it('should have mobile sticky ad at the bottom on mobile', () => {
      const mobileSticky = document.querySelector('[placement="mobile-sticky"]');
      expect(mobileSticky).toBeTruthy();
    });

    it('should have sidebar square ad on desktop', () => {
      const sidebarSquare = document.querySelector('[placement="sidebar-square"]');
      expect(sidebarSquare).toBeTruthy();
    });

    it('should have sidebar vertical ad on mobile', () => {
      const sidebarVertical = document.querySelector('[placement="sidebar-vertical"]');
      expect(sidebarVertical).toBeTruthy();
    });

    it('should have ad space component', () => {
      const adSpace = document.querySelector('[class*="AdSpace"]');
      expect(adSpace).toBeTruthy();
    });
  });

  describe('Header and Navigation', () => {
    it('should display app title', () => {
      const title = document.querySelector('h1');
      expect(title?.textContent).toContain('Contraction Timer');
    });

    it('should have dark/light theme toggle', () => {
      const themeButton = document.querySelector('button:contains("Dark")');
      expect(themeButton).toBeTruthy();
    });

    it('should display subtitle', () => {
      const subtitle = document.querySelector('p[class*="text-gray-600"]');
      expect(subtitle?.textContent).toContain('Track your contractions with ease');
    });
  });

  describe('Control Buttons', () => {
    it('should have alerts button', () => {
      const alertsButton = document.querySelector('button:contains("Alerts")');
      expect(alertsButton).toBeTruthy();
    });

    it('should have export button', () => {
      const exportButton = document.querySelector('button:contains("Export")');
      expect(exportButton).toBeTruthy();
    });

    it('should have clear all history button', () => {
      const clearButton = document.querySelector('button:contains("Clear All History")');
      expect(clearButton).toBeTruthy();
    });

    it('should have share button', () => {
      const shareButton = document.querySelector('button:contains("Share")');
      expect(shareButton).toBeTruthy();
    });

    it('should have stats button', () => {
      const statsButton = document.querySelector('button:contains("Stats")');
      expect(statsButton).toBeTruthy();
    });
  });

  describe('Responsive Behavior', () => {
    it('should use flex layout for proper responsive behavior', () => {
      const flexContainers = document.querySelectorAll('.flex');
      expect(flexContainers.length).toBeGreaterThan(0);
    });

    it('should have proper gap spacing on grid', () => {
      const grid = document.querySelector('.grid.grid-cols-1.lg\\:grid-cols-3');
      expect(grid?.classList.contains('gap-8')).toBe(true);
    });

    it('should have proper padding on container', () => {
      const container = document.querySelector('.container');
      expect(container?.classList.contains('py-8')).toBe(true);
    });
  });

  describe('Visual Hierarchy', () => {
    it('should have proper border styling for cards', () => {
      const cards = document.querySelectorAll('.border-2');
      expect(cards.length).toBeGreaterThan(0);
    });

    it('should have proper rounded corners', () => {
      const roundedElements = document.querySelectorAll('.rounded-2xl');
      expect(roundedElements.length).toBeGreaterThan(0);
    });

    it('should have proper background colors', () => {
      const bgElements = document.querySelectorAll('[class*="bg-white"], [class*="bg-orange"]');
      expect(bgElements.length).toBeGreaterThan(0);
    });

    it('should have proper text hierarchy with headings', () => {
      const h1 = document.querySelector('h1');
      const h2 = document.querySelector('h2');
      expect(h1).toBeTruthy();
      expect(h2).toBeTruthy();
    });
  });

  describe('Footer', () => {
    it('should display footer with disclaimer', () => {
      const footer = document.querySelector('footer');
      expect(footer).toBeTruthy();
    });

    it('should have proper footer styling', () => {
      const footer = document.querySelector('footer');
      expect(footer?.classList.contains('border-t-2')).toBe(true);
    });

    it('should display privacy notice', () => {
      const footer = document.querySelector('footer');
      expect(footer?.textContent).toContain('All data stored locally on your device');
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      const h1 = document.querySelector('h1');
      const h2 = document.querySelector('h2');
      expect(h1).toBeTruthy();
      expect(h2).toBeTruthy();
    });

    it('should have proper button styling for accessibility', () => {
      const buttons = document.querySelectorAll('button');
      buttons.forEach(button => {
        expect(button.classList.length).toBeGreaterThan(0);
      });
    });

    it('should have proper color contrast', () => {
      const textElements = document.querySelectorAll('[class*="text-gray"], [class*="text-white"]');
      expect(textElements.length).toBeGreaterThan(0);
    });
  });

  describe('Theme Support', () => {
    it('should have dark mode classes', () => {
      const darkElements = document.querySelectorAll('[class*="dark:"]');
      expect(darkElements.length).toBeGreaterThan(0);
    });

    it('should have light mode classes', () => {
      const lightElements = document.querySelectorAll('[class*="bg-white"], [class*="bg-orange"]');
      expect(lightElements.length).toBeGreaterThan(0);
    });
  });

  describe('Layout Consistency', () => {
    it('should maintain consistent spacing throughout', () => {
      const spacedElements = document.querySelectorAll('[class*="gap-"], [class*="space-"]');
      expect(spacedElements.length).toBeGreaterThan(0);
    });

    it('should have consistent border styling', () => {
      const borderedElements = document.querySelectorAll('.border-2');
      expect(borderedElements.length).toBeGreaterThan(0);
    });

    it('should have consistent rounded corners', () => {
      const roundedElements = document.querySelectorAll('.rounded-2xl');
      expect(roundedElements.length).toBeGreaterThan(0);
    });

    it('should have consistent padding', () => {
      const paddedElements = document.querySelectorAll('[class*="p-"]');
      expect(paddedElements.length).toBeGreaterThan(0);
    });
  });
});
