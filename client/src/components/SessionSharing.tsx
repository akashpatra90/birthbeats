import { useState } from 'react';
import { ShareableSession } from '@/hooks/useSessionSharing';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Share2, Copy, Check, QrCode, Link2, X, Download } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface SessionSharingProps {
  shareableSession: ShareableSession | null;
  onCreateShare: () => void;
  onCopyLink: (url: string) => Promise<boolean>;
  onRevokeShare: () => void;
  restoreUrl?: string;
  restoreQRCode?: string;
  onCreateRestore?: () => void;
  onCopyRestoreLink?: (url: string) => Promise<boolean>;
}

export function SessionSharing({
  shareableSession,
  onCreateShare,
  onCopyLink,
  onRevokeShare,
  restoreUrl,
  restoreQRCode,
  onCreateRestore,
  onCopyRestoreLink,
}: SessionSharingProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [restoreCopied, setRestoreCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('realtime');

  const handleCopyLink = async () => {
    if (shareableSession) {
      const success = await onCopyLink(shareableSession.shareUrl);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleCopyRestoreLink = async () => {
    if (restoreUrl && onCopyRestoreLink) {
      const success = await onCopyRestoreLink(restoreUrl);
      if (success) {
        setRestoreCopied(true);
        setTimeout(() => setRestoreCopied(false), 2000);
      }
    }
  };

  const handleCreateShare = () => {
    onCreateShare();
  };

  const handleCreateRestore = () => {
    if (onCreateRestore) {
      onCreateRestore();
      setActiveTab('crossdevice');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-2 border-purple-200 hover:bg-purple-50"
        >
          <Share2 className="w-4 h-4" />
          Share
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-purple-600" />
            Share Session
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="realtime">Real-Time View</TabsTrigger>
            <TabsTrigger value="crossdevice">Cross-Device</TabsTrigger>
          </TabsList>

          {/* Real-Time Sharing Tab */}
          <TabsContent value="realtime" className="space-y-4">
            {!shareableSession ? (
              <div className="text-center space-y-4 py-4">
                <p className="text-sm text-gray-600">
                  Create a shareable link so your partner or healthcare provider can view your
                  contractions in real-time.
                </p>
                <Button
                  onClick={handleCreateShare}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Generate Real-Time Link
                </Button>
                <p className="text-xs text-gray-500">
                  Links expire after 24 hours for privacy
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* QR Code */}
                <div className="bg-purple-50 rounded-lg p-4 flex flex-col items-center">
                  <p className="text-xs font-semibold text-purple-900 mb-3">Scan to Share</p>
                  <img
                    src={shareableSession.qrCodeUrl}
                    alt="QR Code"
                    className="w-48 h-48 border-2 border-purple-200 rounded-lg"
                  />
                </div>

                {/* Share Link */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-purple-600" />
                    Share Link
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={shareableSession.shareUrl}
                      readOnly
                      className="flex-1 px-3 py-2 text-sm border-2 border-purple-200 rounded-lg bg-white text-gray-700"
                    />
                    <Button
                      onClick={handleCopyLink}
                      size="sm"
                      className={`gap-2 ${
                        copied
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-purple-600 hover:bg-purple-700'
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Share Token */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-800">Quick Code</label>
                  <div className="bg-purple-100 rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-purple-900 font-mono">
                      {shareableSession.shareToken}
                    </p>
                    <p className="text-xs text-purple-700 mt-1">
                      Share this code for quick access
                    </p>
                  </div>
                </div>

                {/* Info */}
                <div className="p-3 bg-blue-50 rounded-lg border-2 border-blue-100">
                  <p className="text-xs text-blue-900">
                    <strong>How it works:</strong> Your partner can open the link or enter the code
                    to view your session data in real-time. They cannot modify your data.
                  </p>
                </div>

                {/* Revoke Button */}
                <Button
                  onClick={() => {
                    onRevokeShare();
                    setIsOpen(false);
                  }}
                  variant="outline"
                  className="w-full text-red-600 border-red-200 hover:bg-red-50"
                >
                  <X className="w-4 h-4 mr-2" />
                  Revoke Share Link
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Cross-Device Tab */}
          <TabsContent value="crossdevice" className="space-y-4">
            {!restoreUrl ? (
              <div className="text-center space-y-4 py-4">
                <p className="text-sm text-gray-600">
                  Export your session data to restore on another device. Your partner can scan the
                  QR code to restore your cumulative statistics and session history.
                </p>
                <Button
                  onClick={handleCreateRestore}
                  className="w-full bg-green-600 hover:bg-green-700 text-white gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export for Another Device
                </Button>
                <p className="text-xs text-gray-500">
                  Export links expire after 24 hours
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* QR Code */}
                <div className="bg-green-50 rounded-lg p-4 flex flex-col items-center">
                  <p className="text-xs font-semibold text-green-900 mb-3">
                    Scan on Another Device
                  </p>
                  <img
                    src={restoreQRCode}
                    alt="Restore QR Code"
                    className="w-48 h-48 border-2 border-green-200 rounded-lg"
                  />
                </div>

                {/* Restore Link */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-green-600" />
                    Restore Link
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={restoreUrl}
                      readOnly
                      className="flex-1 px-3 py-2 text-sm border-2 border-green-200 rounded-lg bg-white text-gray-700"
                    />
                    <Button
                      onClick={handleCopyRestoreLink}
                      size="sm"
                      className={`gap-2 ${
                        restoreCopied
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-green-600 hover:bg-green-700'
                      }`}
                    >
                      {restoreCopied ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Info */}
                <div className="p-3 bg-green-50 rounded-lg border-2 border-green-100">
                  <p className="text-xs text-green-900">
                    <strong>How it works:</strong> Open this link on another device to restore
                    your session data. Your cumulative statistics and session history will be
                    merged with any existing local data.
                  </p>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
