import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, Clock, Zap, ToggleLeft, ToggleRight } from 'lucide-react';
import { ExportMenu } from './ExportMenu';
import { AlertSettings } from './AlertSettings';
import { AlertSettings as AlertSettingsType } from '@/hooks/useAudioAlerts';
import { CumulativeStats } from '@/hooks/useStatisticalDatabase';
import { calculateRecentStats, calculateOverallStats } from '@/lib/statsCalculations';

export interface Contraction {
  id: string;
  duration: number;
  timestamp: string;
}

interface HistoryProps {
  contractions: Contraction[];
  onRemove?: (id: string) => void;
  onClear?: () => void;
  stats: {
    total: number;
    average: number;
    lastContraction: Contraction | null;
    frequency: number;
  };
  alertSettings?: AlertSettingsType;
  onAlertSettingsChange?: (settings: Partial<AlertSettingsType>) => void;
  onPlayTestAlert?: (type: 'duration' | 'frequency') => void;
  cumulativeStats?: CumulativeStats | null;
  chartRef?: React.RefObject<HTMLDivElement | null>;
  readOnly?: boolean;
}

export function History({
  contractions,
  onRemove,
  onClear,
  stats,
  alertSettings,
  onAlertSettingsChange,
  onPlayTestAlert,
  cumulativeStats,
  chartRef,
  readOnly = false,
}: HistoryProps) {
  const [showRecent, setShowRecent] = useState(true);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Calculate recent and overall stats
  const recentStats = calculateRecentStats(cumulativeStats || null);
  const overallStats = calculateOverallStats(cumulativeStats || null);
  const hasRecentData = recentStats !== null;

  // Determine which stats to display
  const displayStats = showRecent && hasRecentData ? recentStats : overallStats || stats;

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-white to-orange-50/30 rounded-2xl border-2 border-orange-100/50 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white p-6 border-b-2 border-orange-600/20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Contraction History</h2>
          <div className="flex gap-2">
            {alertSettings && onAlertSettingsChange && onPlayTestAlert && (
              <AlertSettings
                settings={alertSettings}
                onUpdate={onAlertSettingsChange}
                onPlayTest={onPlayTestAlert}
              />
            )}
            <ExportMenu contractions={contractions as any} cumulativeStats={cumulativeStats} chartRef={chartRef} />
          </div>
        </div>

        {/* Stats Toggle (only show if there's recent data) */}
        {hasRecentData && (
          <div className="flex items-center justify-center gap-2 mb-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowRecent(!showRecent)}
              className="text-white hover:bg-white/20 transition-colors"
            >
              {showRecent ? (
                <>
                  <ToggleRight className="w-4 h-4 mr-1" />
                  Recent (1hr)
                </>
              ) : (
                <>
                  <ToggleLeft className="w-4 h-4 mr-1" />
                  Overall
                </>
              )}
            </Button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">
              {showRecent && hasRecentData
                ? recentStats.totalContractions
                : stats.total}
            </div>
            <div className="text-xs font-medium opacity-90">Total</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">
              {formatDuration(
                showRecent && hasRecentData
                  ? recentStats.averageDuration
                  : stats.average
              )}
            </div>
            <div className="text-xs font-medium opacity-90">Average</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">
              {showRecent && hasRecentData
                ? Math.round(recentStats.frequency)
                : stats.frequency}
            </div>
            <div className="text-xs font-medium opacity-90">Per Hour</div>
          </div>
        </div>

        {/* Time Range Indicator */}
        {showRecent && hasRecentData && (
          <div className="mt-2 text-center text-xs opacity-75">
            Showing data from the past hour
          </div>
        )}
        {!showRecent && hasRecentData && (
          <div className="mt-2 text-center text-xs opacity-75">
            Showing all-time data
          </div>
        )}
      </div>

      {/* Contraction List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {contractions.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Clock className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No contractions recorded yet</p>
            <p className="text-xs mt-1 opacity-75">Start the timer to track your first contraction</p>
          </div>
        ) : (
          contractions.map((contraction) => (
            <div
              key={contraction.id}
              className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-100 hover:border-orange-300 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-slate-700">
                    {formatDuration(contraction.duration)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {formatTime(contraction.timestamp)}
                  </div>
                </div>
              </div>
              {!readOnly && onRemove && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(contraction.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  aria-label="Delete contraction"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Clear All Button */}
      {!readOnly && onClear && contractions.length > 0 && (
        <div className="p-4 border-t border-orange-100">
          <Button
            variant="outline"
            onClick={onClear}
            className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All History
          </Button>
        </div>
      )}
    </div>
  );
}
