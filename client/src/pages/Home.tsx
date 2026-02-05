import { useContractionHistory } from '@/hooks/useContractionHistory';
import { useAudioAlerts } from '@/hooks/useAudioAlerts';
import { useTheme } from '@/contexts/ThemeContext';
import { Timer } from '@/components/Timer';
import { History } from '@/components/History';
import { AdSpace } from '@/components/AdSpace';
import { Heart, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';

/**
 * Design Philosophy: Warm Wellness
 * - Calming, approachable aesthetic for expectant parents
 * - Warm color palette (terracotta, sage green, soft gold)
 * - Organic curves and soft edges throughout
 * - Emphasis on comfort and reassurance
 */

export default function Home() {
  const {
    contractions,
    addContraction,
    removeContraction,
    clearHistory,
    getStats,
    isLoaded,
  } = useContractionHistory();

  const {
    settings: alertSettings,
    updateSettings: updateAlertSettings,
    playAlert,
    checkAlerts,
    isLoaded: alertsLoaded,
  } = useAudioAlerts();

  const { theme, toggleTheme } = useTheme();

  const stats = getStats();

  // Check alerts when a new contraction is added
  useEffect(() => {
    if (alertsLoaded && stats.lastContraction) {
      checkAlerts(contractions, stats.lastContraction);
    }
  }, [contractions, alertsLoaded, stats.lastContraction, checkAlerts]);

  const handleAddContraction = (duration: number) => {
    addContraction(duration);
    // Alerts will be checked by the useEffect above
  };

  if (!isLoaded || !alertsLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <div className="text-center">
          <Heart className="w-12 h-12 mx-auto mb-4 text-orange-500 animate-pulse" />
          <p className="text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors">
      {/* Header */}
      <header className="border-b-2 border-orange-100/50 dark:border-slate-700/50 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container py-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Heart className="w-8 h-8 text-orange-500" />
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                Contraction Timer
              </h1>
            </div>
            <Button
              onClick={toggleTheme}
              variant="outline"
              size="sm"
              className="gap-2 border-2 border-orange-200 dark:border-slate-600 hover:bg-orange-50 dark:hover:bg-slate-700"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4" />
                  Dark
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4" />
                  Light
                </>
              )}
            </Button>
          </div>
          <p className="text-center text-sm text-gray-600 dark:text-gray-300">
            Track your contractions with ease • History saved locally on your device
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Timer (takes 2 columns on large screens) */}
          <div className="lg:col-span-2 flex flex-col items-center justify-center">
            <div className="w-full max-w-2xl">
              <Timer onComplete={handleAddContraction} />
            </div>
          </div>

          {/* Right: History and Ads */}
          <div className="flex flex-col gap-6">
            {/* History Panel */}
            <div className="flex-1 min-h-96">
              <History
                contractions={contractions}
                onRemove={removeContraction}
                onClear={clearHistory}
                stats={stats}
                alertSettings={alertSettings}
                onAlertSettingsChange={updateAlertSettings}
                onPlayTestAlert={playAlert}
              />
            </div>

            {/* Ad Space */}
            <div className="flex-shrink-0">
              <AdSpace />
            </div>
          </div>
        </div>

        {/* Mobile: Stack everything vertically */}
        <div className="lg:hidden mt-8 space-y-6">
          {/* History for mobile */}
          <div className="min-h-96">
            <History
              contractions={contractions}
              onRemove={removeContraction}
              onClear={clearHistory}
              stats={stats}
              alertSettings={alertSettings}
              onAlertSettingsChange={updateAlertSettings}
              onPlayTestAlert={playAlert}
            />
          </div>

          {/* Ad for mobile */}
          <div>
            <AdSpace />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-orange-100/50 dark:border-slate-700/50 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm mt-12">
        <div className="container py-6 text-center text-sm text-gray-600 dark:text-gray-300">
          <p>
            Built with care for expectant parents • All data stored locally on your device
          </p>
          <p className="mt-2 text-xs opacity-75">
            This tool is for informational purposes. Always consult with your healthcare provider.
          </p>
        </div>
      </footer>
    </div>
  );
}
