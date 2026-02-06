import { Contraction } from '@/hooks/useContractionHistory';
import { Button } from '@/components/ui/button';
import { Trash2, Clock, Zap } from 'lucide-react';
import { ExportMenu } from './ExportMenu';
import { AlertSettings } from './AlertSettings';
import { AlertSettings as AlertSettingsType } from '@/hooks/useAudioAlerts';

import { CumulativeStats } from '@/hooks/useStatisticalDatabase';

interface HistoryProps {
  contractions: Contraction[];
  onRemove: (id: string) => void;
  onClear: () => void;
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
}: HistoryProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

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
            <ExportMenu contractions={contractions} cumulativeStats={cumulativeStats} chartRef={chartRef} />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{stats.total}</div>
            <div className="text-xs font-medium opacity-90">Total</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{formatDuration(stats.average)}</div>
            <div className="text-xs font-medium opacity-90">Average</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{stats.frequency}</div>
            <div className="text-xs font-medium opacity-90">Per Hour</div>
          </div>
        </div>
      </div>

      {/* Contractions List */}
      <div className="flex-1 overflow-y-auto">
        {contractions.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 p-6">
            <div className="text-center">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No contractions recorded yet</p>
              <p className="text-xs opacity-75 mt-1">Start timing to see history</p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-orange-100">
            {contractions.map((contraction, index) => (
              <div
                key={contraction.id}
                className="p-4 hover:bg-orange-50/50 transition-colors group"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-orange-600 bg-orange-100 px-2 py-1 rounded-full">
                        #{contractions.length - index}
                      </span>
                      <span className="text-sm font-medium text-gray-700">
                        {formatTime(contraction.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-500" />
                      <span className="text-sm font-semibold text-gray-800">
                        {formatDuration(contraction.duration)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemove(contraction.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-100 rounded-lg text-red-500"
                    title="Delete contraction"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      {contractions.length > 0 && (
        <div className="border-t-2 border-orange-100 p-4 bg-white/50">
          <Button
            onClick={onClear}
            variant="outline"
            className="w-full text-red-600 border-red-200 hover:bg-red-50"
          >
            Clear All History
          </Button>
        </div>
      )}
    </div>
  );
}
