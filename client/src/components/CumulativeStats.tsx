import { useState } from 'react';
import { CumulativeStats as CumulativeStatsType } from '@/hooks/useStatisticalDatabase';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { TrendingUp, BarChart3, Calendar, Zap } from 'lucide-react';
import { ContractionChart } from './ContractionChart';

interface CumulativeStatsProps {
  stats: CumulativeStatsType | null;
  onNewSession: () => void;
  onClearData: () => void;
}

export function CumulativeStats({ stats, onNewSession, onClearData }: CumulativeStatsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const formatDuration = (seconds: number) => {
    if (!isFinite(seconds)) return '—';
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  if (!stats) return null;

  // Provide safe defaults for potentially undefined properties
  const safeStats = {
    ...stats,
    overallAverageDuration: stats.overallAverageDuration ?? 0,
    longestContraction: stats.longestContraction ?? 0,
    shortestContraction: stats.shortestContraction ?? Infinity,
    overallFrequency: stats.overallFrequency ?? 0,
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-2 border-indigo-200 hover:bg-indigo-50"
        >
          <TrendingUp className="w-4 h-4" />
          Stats
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            Cumulative Statistics
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Contraction Pattern Chart */}
          <ContractionChart stats={stats} />

          {/* Overview Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-indigo-50 rounded-lg p-3 border-2 border-indigo-100">
              <p className="text-xs text-indigo-700 font-semibold mb-1">Total Sessions</p>
              <p className="text-2xl font-bold text-indigo-900">{safeStats.totalSessions}</p>
            </div>
            <div className="bg-indigo-50 rounded-lg p-3 border-2 border-indigo-100">
              <p className="text-xs text-indigo-700 font-semibold mb-1">Total Contractions</p>
              <p className="text-2xl font-bold text-indigo-900">{safeStats.totalContractions}</p>
            </div>
          </div>

          {/* Detailed Stats */}
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border-2 border-gray-100">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-orange-500" />
                <span className="text-sm text-gray-700">Overall Average Duration</span>
              </div>
              <span className="font-semibold text-gray-900">
                {formatDuration(safeStats.overallAverageDuration)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border-2 border-gray-100">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-700">Overall Frequency</span>
              </div>
              <span className="font-semibold text-gray-900">
                {(stats.overallFrequency || 0).toFixed(1)}/hour
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border-2 border-gray-100">
              <span className="text-sm text-gray-700">Longest Contraction</span>
              <span className="font-semibold text-gray-900">
                {formatDuration(stats.longestContraction)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border-2 border-gray-100">
              <span className="text-sm text-gray-700">Shortest Contraction</span>
              <span className="font-semibold text-gray-900">
                {formatDuration(stats.shortestContraction)}
              </span>
            </div>
          </div>

          {/* Session History */}
          {stats.sessionHistory.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Recent Sessions
              </h3>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {stats.sessionHistory.slice(-5).reverse().map((session, idx) => (
                  <div
                    key={session.sessionId}
                    className="p-2 bg-gray-50 rounded-lg border-2 border-gray-100 text-xs"
                  >
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-gray-800">
                        Session {stats.sessionHistory.length - idx}
                      </span>
                      <span className="text-gray-600">
                        {new Date(session.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                      <span>{session.stats.total} contractions</span>
                      <span>Avg: {formatDuration(session.stats.averageDuration)}</span>
                      <span>{session.stats.frequency.toFixed(1)}/hr</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2 pt-4 border-t-2 border-gray-100">
            <Button
              onClick={() => {
                onNewSession();
                setIsOpen(false);
              }}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Start New Session
            </Button>
            <Button
              onClick={() => {
                if (confirm('Clear all cumulative data? This cannot be undone.')) {
                  onClearData();
                  setIsOpen(false);
                }
              }}
              variant="outline"
              className="w-full text-red-600 border-red-200 hover:bg-red-50"
            >
              Clear All Data
            </Button>
          </div>

          {/* Info */}
          <div className="p-3 bg-amber-50 rounded-lg border-2 border-amber-100">
            <p className="text-xs text-amber-900">
              <strong>Note:</strong> All data is stored locally on your device. Starting a new
              session preserves your cumulative statistics while allowing fresh tracking.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
