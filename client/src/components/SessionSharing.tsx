import { useState } from 'react';
import { ShareableSession } from '@/hooks/useSessionSharing';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Share2, Copy, Check, QrCode, Link2, X } from 'lucide-react';

interface SessionSharingProps {
  shareableSession: ShareableSession | null;
  onCreateShare: () => void;
  onCopyLink: (url: string) => Promise<boolean>;
  onRevokeShare: () => void;
}

export function SessionSharing({
  shareableSession,
  onCreateShare,
  onCopyLink,
  onRevokeShare,
}: SessionSharingProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    if (shareableSession) {
      const success = await onCopyLink(shareableSession.shareUrl);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleCreateShare = () => {
    onCreateShare();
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
            Share This Session
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {!shareableSession ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-gray-600">
                Create a shareable link so your partner or healthcare provider can view your
                contractions in real-time or access your session data.
              </p>
              <Button
                onClick={handleCreateShare}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              >
                Generate Share Link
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
