import { useState } from 'react';
import { Contraction } from '@/hooks/useContractionHistory';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Download, FileText, File } from 'lucide-react';
import { downloadCSV, downloadPDF } from '@/lib/exportUtils';
import { toast } from 'sonner';
import { CumulativeStats } from '@/hooks/useStatisticalDatabase';

interface ExportMenuProps {
  contractions: Contraction[];
  cumulativeStats?: CumulativeStats | null;
  chartRef?: React.RefObject<HTMLDivElement | null>;
}

export function ExportMenu({ contractions, cumulativeStats, chartRef }: ExportMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleExportCSV = () => {
    downloadCSV(contractions);
    setIsOpen(false);
  };

  const handleExportPDF = async () => {
    try {
      toast.loading('Generating PDF report...');
      const { downloadPDFReport } = await import('@/lib/pdfExportUtils');
      if (cumulativeStats && chartRef?.current) {
        await downloadPDFReport(
          cumulativeStats,
          chartRef.current,
          `contraction-report-${new Date().toISOString().split('T')[0]}.pdf`
        );
        toast.success('Professional PDF report downloaded successfully');
      } else {
        // Fallback to simple PDF if no chart data
        downloadPDF(contractions);
        toast.success('PDF report downloaded successfully');
      }
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to download PDF:', error);
      toast.error('Failed to generate PDF report');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-2 border-green-200 hover:bg-green-50"
          disabled={contractions.length === 0}
        >
          <Download className="w-4 h-4" />
          Export
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5 text-green-600" />
            Export Contraction History
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* CSV Export */}
          <button
            onClick={handleExportCSV}
            className="w-full p-4 text-left rounded-lg border-2 border-green-200 hover:bg-green-50 transition-colors group"
          >
            <div className="flex items-start gap-3">
              <FileText className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-800 group-hover:text-green-700">
                  Download as CSV
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Spreadsheet format for Excel, Google Sheets, or data analysis
                </p>
              </div>
            </div>
          </button>

          {/* PDF Export */}
          <button
            onClick={handleExportPDF}
            className="w-full p-4 text-left rounded-lg border-2 border-green-200 hover:bg-green-50 transition-colors group"
          >
            <div className="flex items-start gap-3">
              <File className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-800 group-hover:text-green-700">
                  Download as PDF
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {cumulativeStats
                    ? 'Professional report with charts and statistics for healthcare providers'
                    : 'Professional report with statistics for healthcare providers'}
                </p>
              </div>
            </div>
          </button>

          {/* Info */}
          <div className="p-3 bg-amber-50 rounded-lg border-2 border-amber-100">
            <p className="text-xs text-amber-900">
              <strong>Tip:</strong> Share your exported history with your healthcare provider to track labor progression.
            </p>
          </div>

          <div className="text-xs text-gray-500 text-center">
            {contractions.length} contraction{contractions.length !== 1 ? 's' : ''} recorded
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
