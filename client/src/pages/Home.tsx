import { useAudioAlerts } from '@/hooks/useAudioAlerts';
import { useTheme } from '@/contexts/ThemeContext';
import { GoogleAdUnit } from '@/components/GoogleAdUnit';
import { AD_PLACEMENTS } from '@/lib/googleAdsUtils';
import { useStatisticalDatabase } from '@/hooks/useStatisticalDatabase';
import { useSessionSharing } from '@/hooks/useSessionSharing';
import { useSessionRestore } from '@/hooks/useSessionRestore';
import { useContractionHistory } from '@/hooks/useContractionHistory';
import { useNotificationReminders } from '@/hooks/useNotificationReminders';
import { Timer } from '@/components/Timer';
import { History } from '@/components/History';
import { AdSpace } from '@/components/AdSpace';
import { SessionSharing } from '@/components/SessionSharing';
import { SessionRestore } from '@/components/SessionRestore';
import { CumulativeStats } from '@/components/CumulativeStats';
import { ContractionChart } from '@/components/ContractionChart';
import { NotificationSettings } from '@/components/NotificationSettings';
import { Heart, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useRef } from 'react';
import { downloadPDFReport } from '@/lib/pdfExportUtils';
import { toast } from 'sonner';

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

  const {
    currentSessionId,
    cumulativeStats,
    recordSession,
    startNewSession,
    getSessionById,
    clearAllData,
    isLoaded: statsLoaded,
  } = useStatisticalDatabase();

  const {
    shareableSession,
    createShareableLink,
    getSessionIdFromToken,
    copyToClipboard,
    revokeShareLink,
  } = useSessionSharing();

  const {
    createRestorableSession,
    generateRestoreUrl,
    generateRestoreQRCode,
  } = useSessionRestore();

  const [restoreUrl, setRestoreUrl] = useState<string | undefined>(undefined);
  const [restoreQRCode, setRestoreQRCode] = useState<string | undefined>(undefined);
  const [isSharedView, setIsSharedView] = useState(false);
  const [sharedSessionId, setSharedSessionId] = useState<string | null>(null);
  const [lastRecordedCount, setLastRecordedCount] = useState(0);
  const chartRef = useRef<HTMLDivElement>(null);
  const { startReminders } = useNotificationReminders();

  const stats = getStats();

  // Check for share token in URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareToken = params.get('share');

    if (shareToken) {
      const sessionId = getSessionIdFromToken(shareToken);
      if (sessionId) {
        setSharedSessionId(sessionId);
        setIsSharedView(true);
        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, []);

  // Check alerts when a new contraction is added
  useEffect(() => {
    if (alertsLoaded && stats.lastContraction) {
      checkAlerts(contractions, stats.lastContraction);
    }
  }, [contractions, alertsLoaded, stats.lastContraction]);

  // Start notification reminders
  useEffect(() => {
    if (stats.lastContraction) {
      startReminders(new Date(stats.lastContraction.timestamp).getTime());
    }
  }, [stats.lastContraction, startReminders]);

  // Record session to database when contractions change
  useEffect(() => {
    if (statsLoaded && contractions.length > 0 && contractions.length !== lastRecordedCount) {
      recordSession(
        contractions.map(c => ({
          duration: c.duration,
          timestamp: c.timestamp,
        }))
      );
      setLastRecordedCount(contractions.length);
    }
  }, [contractions.length, statsLoaded]);

  const handleAddContraction = (duration: number) => {
    addContraction(duration);
  };

  const handleCreateShare = () => {
    createShareableLink(currentSessionId);
  };

  const handleCopyLink = async (url: string) => {
    return await copyToClipboard(url);
  };

  const handleRevokeShare = () => {
    if (shareableSession) {
      revokeShareLink(shareableSession.shareToken);
    }
  };

  const handleCreateRestore = () => {
    if (cumulativeStats) {
      const token = createRestorableSession(cumulativeStats);
      const url = generateRestoreUrl(token);
      const qrCode = generateRestoreQRCode(url);
      setRestoreUrl(url);
      setRestoreQRCode(qrCode);
    }
  };

  const handleCopyRestoreLink = async (url: string) => {
    return await copyToClipboard(url);
  };

  const handleNewSession = () => {
    startNewSession();
    clearHistory();
  };

  const handleClearAllData = () => {
    clearAllData();
    clearHistory();
  };

  const handleDownloadPDF = async () => {
    if (!cumulativeStats) {
      toast.error('No data to export');
      return;
    }

    try {
      toast.loading('Generating PDF report...');
      await downloadPDFReport(cumulativeStats, chartRef.current, `contraction-report-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF report downloaded successfully');
    } catch (error) {
      console.error('Failed to download PDF:', error);
      toast.error('Failed to generate PDF report');
    }
  };

  // Render shared view
  if (isSharedView && sharedSessionId && cumulativeStats) {
    const sharedSession = getSessionById(sharedSessionId);

    if (!sharedSession) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
          <div className="text-center space-y-4">
            <Heart className="w-12 h-12 mx-auto text-orange-500 opacity-50" />
            <p className="text-gray-600 dark:text-gray-300">Session not found or expired</p>
            <Button
              onClick={() => {
                setIsSharedView(false);
                setSharedSessionId(null);
              }}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              Back to Timer
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors">
        <header className="border-b-2 border-orange-100/50 dark:border-slate-700/50 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="container py-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Heart className="w-8 h-8 text-orange-500" />
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                  Shared Session View
                </h1>
              </div>
              <Button
                onClick={() => {
                  setIsSharedView(false);
                  setSharedSessionId(null);
                }}
                variant="outline"
                className="gap-2"
              >
                Close
              </Button>
            </div>
            <p className="text-center text-sm text-gray-600 dark:text-gray-300">
              Viewing shared contraction data
            </p>
          </div>
        </header>

        <main className="container py-8">
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Session Info */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-orange-100/50 dark:border-slate-700/50 p-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                Session Data
              </h2>

              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-orange-50 dark:bg-slate-700 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    {sharedSession.stats.total}
                  </div>
                  <div className="text-xs font-medium text-gray-600 dark:text-gray-300">
                    Contractions
                  </div>
                </div>
                <div className="bg-orange-50 dark:bg-slate-700 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    {Math.floor(sharedSession.stats.averageDuration / 60)}m{' '}
                    {Math.round(sharedSession.stats.averageDuration % 60)}s
                  </div>
                  <div className="text-xs font-medium text-gray-600 dark:text-gray-300">
                    Average
                  </div>
                </div>
                <div className="bg-orange-50 dark:bg-slate-700 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    {sharedSession.stats.frequency.toFixed(1)}
                  </div>
                  <div className="text-xs font-medium text-gray-600 dark:text-gray-300">
                    Per Hour
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <p>
                  <strong>Session ID:</strong> {sharedSession.sessionId}
                </p>
                <p>
                  <strong>Created:</strong>{' '}
                  {new Date(sharedSession.createdAt).toLocaleString()}
                </p>
                <p>
                  <strong>Contractions Recorded:</strong> {sharedSession.contractions.length}
                </p>
              </div>
            </div>

            {/* Contraction List */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-orange-100/50 dark:border-slate-700/50 p-6">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                Contraction Timeline
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {sharedSession.contractions.map((c, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-lg"
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-white">
                        #{sharedSession.contractions.length - idx}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {new Date(c.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
                      {Math.floor(c.duration / 60)}m {Math.round(c.duration % 60)}s
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!isLoaded || !alertsLoaded || !statsLoaded) {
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
      {/* Header Ad */}
      <div className="bg-white/50 dark:bg-slate-800/50 border-b border-orange-100/50 dark:border-slate-700/50">
        <div className="container py-2 flex justify-center">
          <GoogleAdUnit
            slotId={AD_PLACEMENTS.HEADER_BANNER.slotId}
            format="auto"
            fullWidth={true}
            placement="header-banner"
            className="w-full"
          />
        </div>
      </div>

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
            {/* Top Ad - Sidebar Square */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-green-100/50 dark:border-slate-700/50 p-2 hidden lg:block">
              <GoogleAdUnit
                slotId={AD_PLACEMENTS.SIDEBAR_SQUARE.slotId}
                format="auto"
                fullWidth={true}
                placement="sidebar-square"
              />
            </div>
            {/* Contraction Pattern Chart */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-blue-100/50 dark:border-slate-700/50 p-4">
              <div ref={chartRef}>
                <ContractionChart stats={cumulativeStats} />
              </div>
            </div>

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

            {/* Session Controls */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-purple-100/50 dark:border-slate-700/50 p-4 space-y-2">
              <div className="flex gap-2">
                <NotificationSettings lastContractionTime={stats.lastContraction ? new Date(stats.lastContraction.timestamp).getTime() : null} />
                <Button
                  onClick={handleDownloadPDF}
                  variant="outline"
                  size="sm"
                  className="gap-2 border-2 border-green-200 hover:bg-green-50 flex-1"
                >
                  📥 PDF
                </Button>
              </div>
              <SessionSharing
                shareableSession={shareableSession}
                onCreateShare={handleCreateShare}
                onCopyLink={handleCopyLink}
                onRevokeShare={handleRevokeShare}
                restoreUrl={restoreUrl}
                restoreQRCode={restoreQRCode}
                onCreateRestore={handleCreateRestore}
                onCopyRestoreLink={handleCopyRestoreLink}
              />
              <CumulativeStats
                stats={cumulativeStats}
                onNewSession={handleNewSession}
                onClearData={handleClearAllData}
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
          {/* Contraction Pattern Chart for mobile */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-blue-100/50 dark:border-slate-700/50 p-4">
            <div ref={chartRef}>
              <ContractionChart stats={cumulativeStats} />
            </div>
          </div>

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

          {/* Session Controls for mobile */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-purple-100/50 dark:border-slate-700/50 p-4 space-y-2">
            <div className="flex gap-2">
              <NotificationSettings lastContractionTime={stats.lastContraction ? new Date(stats.lastContraction.timestamp).getTime() : null} />
              <Button
                onClick={handleDownloadPDF}
                variant="outline"
                size="sm"
                className="gap-2 border-2 border-green-200 hover:bg-green-50 flex-1"
              >
                📥 PDF
              </Button>
            </div>
            <SessionSharing
              shareableSession={shareableSession}
              onCreateShare={handleCreateShare}
              onCopyLink={handleCopyLink}
              onRevokeShare={handleRevokeShare}
              restoreUrl={restoreUrl}
              restoreQRCode={restoreQRCode}
              onCreateRestore={handleCreateRestore}
              onCopyRestoreLink={handleCopyRestoreLink}
            />
            <CumulativeStats
              stats={cumulativeStats}
              onNewSession={handleNewSession}
              onClearData={handleClearAllData}
            />
          </div>

          {/* Ad for mobile - Sidebar Vertical (hidden on desktop) */}
          <div className="lg:hidden">
            <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-green-100/50 dark:border-slate-700/50 p-2">
              <GoogleAdUnit
                slotId={AD_PLACEMENTS.SIDEBAR_VERTICAL.slotId}
                format="auto"
                fullWidth={true}
                placement="sidebar-vertical"
              />
            </div>
          </div>
          <div>
            <AdSpace />
          </div>
        </div>

        <SessionRestore onRestoreComplete={() => window.location.reload()} />
      </main>

      {/* Footer Ad */}
      <div className="bg-white/50 dark:bg-slate-800/50 border-t border-orange-100/50 dark:border-slate-700/50 py-4">
        <div className="container flex justify-center">
          <GoogleAdUnit
            slotId={AD_PLACEMENTS.FOOTER_BANNER.slotId}
            format="auto"
            fullWidth={true}
            placement="footer-banner"
            className="w-full"
          />
        </div>
      </div>

      {/* Mobile Sticky Ad */}
      <div className="fixed bottom-0 left-0 right-0 lg:hidden bg-white/95 dark:bg-slate-800/95 border-t border-orange-100/50 dark:border-slate-700/50 z-50">
        <div className="container py-1 flex justify-center">
          <GoogleAdUnit
            slotId={AD_PLACEMENTS.MOBILE_STICKY.slotId}
            format="auto"
            fullWidth={true}
            placement="mobile-sticky"
            className="w-full"
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t-2 border-orange-100/50 dark:border-slate-700/50 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm mt-12 pb-20 lg:pb-12">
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
