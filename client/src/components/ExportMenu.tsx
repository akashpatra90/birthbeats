import { useState } from 'react';
import { Contraction } from '@/hooks/useContractionHistory';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Download, FileText, File } from 'lucide-react';
import { downloadCSV, downloadPDF } from '@/lib/exportUtils';

interface ExportMenuProps {
  contractions: Contraction[];
}

export function ExportMenu({ contractions }: ExportMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleExportCSV = () => {
    downloadCSV(contractions);
    setIsOpen(false);
  };

  const handleExportPDF = () => {
    downloadPDF(contractions);
    setIsOpen(false);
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
                  Professional report with statistics for healthcare providers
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
