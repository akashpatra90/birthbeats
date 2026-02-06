import { useEffect, useState } from 'react';
import { useSessionRestore } from '@/hooks/useSessionRestore';
import { useStatisticalDatabase } from '@/hooks/useStatisticalDatabase';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface SessionRestoreProps {
  onRestoreComplete?: () => void;
}

/**
 * Component for handling session restoration from QR codes
 * Detects restore data in URL and allows users to merge restored data
 */
export function SessionRestore({ onRestoreComplete }: SessionRestoreProps) {
  const { restoreData, isLoaded, restoreError, clearRestoreData } = useSessionRestore();
  const { cumulativeStats, recordSession } = useStatisticalDatabase();
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  // Check if there's restore data in URL
  useEffect(() => {
    if (!isLoaded) return;

    if (restoreError) {
      toast.error(restoreError);
      return;
    }

    if (restoreData) {
      setShowRestoreDialog(true);
    }
  }, [isLoaded, restoreData, restoreError]);

  const handleRestoreSession = async () => {
    if (!restoreData) return;

    setIsRestoring(true);
    try {
      // Merge the restored session history with current data
      const restoredStats = restoreData.cumulativeStats;

      // If there's existing data, we'll merge it
      if (cumulativeStats && cumulativeStats.sessionHistory.length > 0) {
        // Merge session histories
        const mergedSessions = [
          ...restoredStats.sessionHistory,
          ...cumulativeStats.sessionHistory,
        ];

        // Recalculate cumulative stats
        const totalContractions = mergedSessions.reduce(
          (sum, session) => sum + session.contractions.length,
          0
        );

        const allContractions = mergedSessions.flatMap(s => s.contractions);
        const overallAverageDuration =
          allContractions.length > 0
            ? allContractions.reduce((sum, c) => sum + c.duration, 0) / allContractions.length
            : 0;

        const longestContraction = Math.max(
          ...allContractions.map(c => c.duration),
          0
        );
        const shortestContraction = Math.min(
          ...allContractions.map(c => c.duration),
          Infinity
        );

        // Store merged data
        const mergedStats = {
          ...restoredStats,
          totalSessions: mergedSessions.length,
          totalContractions,
          overallAverageDuration,
          longestContraction,
          shortestContraction,
          sessionHistory: mergedSessions,
        };

        localStorage.setItem('contraction_stats_db', JSON.stringify(mergedStats));
        toast.success('Session restored and merged with your local data!');
      } else {
        // No existing data, just restore
        localStorage.setItem('contraction_stats_db', JSON.stringify(restoredStats));
        toast.success('Session restored successfully!');
      }

      // Clear the restore data and URL
      clearRestoreData();

      setShowRestoreDialog(false);

      if (onRestoreComplete) {
        onRestoreComplete();
      }

      // Reload to show updated data
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (error) {
      console.error('Failed to restore session:', error);
      toast.error('Failed to restore session. Please try again.');
    } finally {
      setIsRestoring(false);
    }
  };

  const handleDismiss = () => {
    clearRestoreData();
    setShowRestoreDialog(false);
  };

  if (!restoreData) return null;

  const stats = restoreData.cumulativeStats;
  const exportedDate = new Date(restoreData.exportedAt).toLocaleString();

  return (
    <Dialog open={showRestoreDialog} onOpenChange={setShowRestoreDialog}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            Restore Session Data?
          </DialogTitle>
          <DialogDescription>
            You're about to restore session data from another device. This will merge with your current data.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-lg bg-amber-50 p-4 dark:bg-amber-950">
            <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
              Session Data Summary
            </p>
            <div className="mt-2 space-y-1 text-sm text-amber-800 dark:text-amber-200">
              <p>
                <span className="font-semibold">Sessions:</span> {stats.totalSessions}
              </p>
              <p>
                <span className="font-semibold">Total Contractions:</span> {stats.totalContractions}
              </p>
              <p>
                <span className="font-semibold">Average Duration:</span>{' '}
                {Math.round(stats.overallAverageDuration)}s
              </p>
              <p>
                <span className="font-semibold">Exported:</span> {exportedDate}
              </p>
            </div>
          </div>

          {cumulativeStats && cumulativeStats.sessionHistory.length > 0 && (
            <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-950">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                <CheckCircle className="mb-1 inline h-4 w-4" /> Local Data Detected
              </p>
              <p className="mt-1 text-sm text-blue-800 dark:text-blue-200">
                Your local data will be merged with the restored session.
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleDismiss}
            disabled={isRestoring}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleRestoreSession}
            disabled={isRestoring}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            {isRestoring ? 'Restoring...' : 'Restore Session'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
