import { useState } from 'react';
import { AlertSettings as AlertSettingsType, useAudioAlerts } from '@/hooks/useAudioAlerts';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Bell, Volume2, Clock } from 'lucide-react';

interface AlertSettingsProps {
  settings: AlertSettingsType;
  onUpdate: (settings: Partial<AlertSettingsType>) => void;
  onPlayTest: (type: 'duration' | 'frequency') => void;
}

export function AlertSettings({ settings, onUpdate, onPlayTest }: AlertSettingsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-2 border-orange-200 hover:bg-orange-50"
        >
          <Bell className="w-4 h-4" />
          Alerts
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-orange-500" />
            Audio Alert Settings
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Enable/Disable Toggle */}
          <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border-2 border-orange-100">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-orange-500" />
              <div>
                <p className="font-semibold text-gray-800">Audio Alerts</p>
                <p className="text-xs text-gray-600">
                  {settings.enabled ? 'Enabled' : 'Disabled'}
                </p>
              </div>
            </div>
            <button
              onClick={() => onUpdate({ enabled: !settings.enabled })}
              className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                settings.enabled ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                  settings.enabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {settings.enabled && (
            <>
              {/* Duration Threshold */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 font-semibold text-gray-800">
                  <Clock className="w-4 h-4 text-orange-500" />
                  Duration Alert Threshold
                </label>
                <p className="text-xs text-gray-600 mb-2">
                  Alert when a single contraction reaches this duration (active labor threshold)
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="30"
                    max="120"
                    step="10"
                    value={settings.durationThreshold}
                    onChange={(e) => onUpdate({ durationThreshold: parseInt(e.target.value) })}
                    className="flex-1 h-2 bg-orange-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-orange-600 min-w-16 text-right">
                    {formatDuration(settings.durationThreshold)}
                  </span>
                </div>
                <button
                  onClick={() => onPlayTest('duration')}
                  className="text-xs text-orange-600 hover:text-orange-700 font-medium"
                >
                  ► Test sound
                </button>
              </div>

              {/* Frequency Threshold */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 font-semibold text-gray-800">
                  <Zap className="w-4 h-4 text-orange-500" />
                  Frequency Alert Threshold
                </label>
                <p className="text-xs text-gray-600 mb-2">
                  Alert when contractions reach this frequency per hour (active labor: 8+, transition: 12+)
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="4"
                    max="15"
                    step="1"
                    value={settings.frequencyThreshold}
                    onChange={(e) => onUpdate({ frequencyThreshold: parseInt(e.target.value) })}
                    className="flex-1 h-2 bg-orange-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-orange-600 min-w-12 text-right">
                    {settings.frequencyThreshold}/hr
                  </span>
                </div>
                <button
                  onClick={() => onPlayTest('frequency')}
                  className="text-xs text-orange-600 hover:text-orange-700 font-medium"
                >
                  ► Test sound
                </button>
              </div>

              {/* Volume Control */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 font-semibold text-gray-800">
                  <Volume2 className="w-4 h-4 text-orange-500" />
                  Volume
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={settings.volume}
                    onChange={(e) => onUpdate({ volume: parseFloat(e.target.value) })}
                    className="flex-1 h-2 bg-orange-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-orange-600 min-w-12 text-right">
                    {Math.round(settings.volume * 100)}%
                  </span>
                </div>
              </div>

              {/* Medical Reference */}
              <div className="p-3 bg-blue-50 rounded-lg border-2 border-blue-100">
                <p className="text-xs font-semibold text-blue-900 mb-1">Medical Reference:</p>
                <ul className="text-xs text-blue-800 space-y-1">
                  <li>• <strong>Early labor:</strong> 3-5 min contractions, 5-8/hour</li>
                  <li>• <strong>Active labor:</strong> 4-6 min contractions, 8-12/hour</li>
                  <li>• <strong>Transition:</strong> 6-8 min contractions, 12+/hour</li>
                </ul>
              </div>
            </>
          )}

          <Button
            onClick={() => setIsOpen(false)}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white"
          >
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Zap icon component (for frequency)
function Zap(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}
