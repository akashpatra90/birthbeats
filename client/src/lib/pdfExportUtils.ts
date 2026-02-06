import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import type { CumulativeStats } from '@/hooks/useStatisticalDatabase';

/**
 * Generate a professional PDF report with contraction data and charts
 * Follows medical documentation standards
 */
export async function generatePDFReport(
  stats: CumulativeStats,
  chartElement: HTMLElement | null
): Promise<Blob> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  // Helper function to add text with proper spacing
  const addText = (text: string, options: any = {}) => {
    const { fontSize = 12, fontStyle = 'normal', color = [0, 0, 0], spacing = 5 } = options;
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.setFont('helvetica', fontStyle);

    const lines = doc.splitTextToSize(text, contentWidth);
    doc.text(lines, margin, yPosition);
    yPosition += lines.length * (fontSize / 3) + spacing;

    // Check if we need a new page
    if (yPosition > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
    }
  };

  // Header
  addText('CONTRACTION TIMER REPORT', {
    fontSize: 18,
    fontStyle: 'bold',
    color: [31, 41, 55],
    spacing: 10,
  });

  addText(`Generated: ${new Date().toLocaleString()}`, {
    fontSize: 10,
    color: [107, 114, 128],
    spacing: 8,
  });

  // Add horizontal line
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 8;

  // Summary Section
  addText('SUMMARY', {
    fontSize: 14,
    fontStyle: 'bold',
    color: [31, 41, 55],
    spacing: 6,
  });

  const summaryData = [
    [`Total Sessions: ${stats.totalSessions}`, `Total Contractions: ${stats.totalContractions}`],
    [
      `Average Duration: ${formatDuration(stats.overallAverageDuration)}`,
      `Longest: ${formatDuration(stats.longestContraction)}`,
    ],
    [
      `Shortest: ${formatDuration(stats.shortestContraction)}`,
      `Frequency: ${calculateFrequency(stats).toFixed(1)}/hour`,
    ],
  ];

  // Create summary table
  doc.setFontSize(10);
  summaryData.forEach(row => {
    doc.setTextColor(51, 65, 85);
    doc.text(String(row[0]), margin, yPosition);
    doc.text(String(row[1]), margin + contentWidth / 2, yPosition);
    yPosition += 6;
  });

  yPosition += 4;

  // Labor Phase Assessment
  const laborPhase = assessLaborPhase(stats);
  addText('LABOR PHASE ASSESSMENT', {
    fontSize: 14,
    fontStyle: 'bold',
    color: [31, 41, 55],
    spacing: 6,
  });

  addText(`Current Phase: ${laborPhase.phase}`, {
    fontSize: 11,
    fontStyle: 'bold',
    color: laborPhase.color,
    spacing: 4,
  });

  addText(laborPhase.description, {
    fontSize: 10,
    color: [51, 65, 85],
    spacing: 8,
  });

  // Session Details
  addText('SESSION DETAILS', {
    fontSize: 14,
    fontStyle: 'bold',
    color: [31, 41, 55],
    spacing: 6,
  });

  stats.sessionHistory.forEach((session, index) => {
    const sessionDate = new Date(session.createdAt).toLocaleString();
    addText(`Session ${index + 1}: ${sessionDate}`, {
      fontSize: 10,
      fontStyle: 'bold',
      color: [59, 130, 246],
      spacing: 3,
    });

    addText(
      `Contractions: ${session.contractions.length} | ` +
        `Avg Duration: ${formatDuration(session.stats.averageDuration)} | ` +
        `Frequency: ${session.stats.frequency.toFixed(1)}/hour`,
      {
        fontSize: 9,
        color: [75, 85, 99],
        spacing: 5,
      }
    );
  });

  // Add chart if available
  if (chartElement) {
    yPosition += 5;

    try {
      const canvas = await html2canvas(chartElement, {
        backgroundColor: '#ffffff',
        scale: 2,
      });

      const chartImage = canvas.toDataURL('image/png');
      const chartWidth = contentWidth;
      const chartHeight = (canvas.height / canvas.width) * chartWidth;

      // Check if chart fits on current page
      if (yPosition + chartHeight > pageHeight - margin) {
        doc.addPage();
        yPosition = margin;
      }

      addText('CONTRACTION PATTERN CHART', {
        fontSize: 14,
        fontStyle: 'bold',
        color: [31, 41, 55],
        spacing: 6,
      });

      doc.addImage(chartImage, 'PNG', margin, yPosition, chartWidth, chartHeight, undefined, 'NONE');
      yPosition += chartHeight + 8;
    } catch (error) {
      console.error('Failed to add chart to PDF:', error);
    }
  }

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
    const footerText = 'This report is for informational purposes. Please share with your healthcare provider.';
  doc.text(footerText, margin, pageHeight - 10);

  // Return as blob
  return doc.output('blob') as Blob;
}

/**
 * Download PDF report
 */
export async function downloadPDFReport(
  stats: CumulativeStats,
  chartElement: HTMLElement | null,
  filename: string = 'contraction-report.pdf'
): Promise<void> {
  try {
    const blobResult = await generatePDFReport(stats, chartElement);
    const blob = blobResult instanceof Blob ? blobResult : new Blob([blobResult], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a') as HTMLAnchorElement;
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to download PDF:', error);
    throw new Error(`Failed to generate PDF report: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Format duration in seconds to readable string
 */
function formatDuration(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '—';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}m ${secs}s`;
}

/**
 * Calculate overall frequency per hour
 */
function calculateFrequency(stats: CumulativeStats): number {
  if (stats.totalContractions === 0 || stats.sessionHistory.length === 0) {
    return 0;
  }

  // Calculate total time span
  const sessions = stats.sessionHistory;
  const firstTime = new Date(sessions[0].createdAt).getTime();
  const lastTime = new Date(sessions[sessions.length - 1].createdAt).getTime();
  const durationHours = (lastTime - firstTime) / (1000 * 60 * 60);

  if (durationHours === 0) return 0;
  return stats.totalContractions / durationHours;
}

/**
 * Assess current labor phase based on medical guidelines
 */
function assessLaborPhase(stats: CumulativeStats) {
  const frequency = calculateFrequency(stats);
  const avgDuration = stats.overallAverageDuration;

  // Medical guidelines for labor phases
  if (frequency >= 48 && avgDuration >= 60) {
    return {
      phase: 'Transition Phase',
      description:
        'You are in the transition phase of labor. Contractions are very frequent and intense. ' +
        'This is typically the shortest phase but the most intense. Contact your healthcare provider if not already in active labor.',
      color: [220, 38, 38], // red
    };
  } else if (frequency >= 30 && avgDuration >= 45) {
    return {
      phase: 'Active Labor',
      description:
        'You are in active labor. Contractions are strong and frequent. ' +
        'Continue monitoring and contact your healthcare provider to confirm labor progression.',
      color: [234, 88, 12], // orange
    };
  } else if (frequency >= 18 && avgDuration >= 30) {
    return {
      phase: 'Early Labor',
      description:
        'You are in early labor. Contractions are becoming regular and stronger. ' +
        'Continue monitoring and contact your healthcare provider when contractions become more frequent.',
      color: [59, 130, 246], // blue
    };
  } else {
    return {
      phase: 'Pre-Labor / Not in Active Labor',
      description:
        'Based on current contraction patterns, you do not appear to be in active labor yet. ' +
        'Continue monitoring and contact your healthcare provider with any concerns.',
      color: [107, 114, 128], // gray
    };
  }
}
