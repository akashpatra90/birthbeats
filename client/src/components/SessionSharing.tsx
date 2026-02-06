import { useState, useEffect } from 'react';
import { ShareableSession } from '@/hooks/useSessionSharing';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Share2, Copy, Check, Link2, Smartphone } from 'lucide-react';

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
  restoreUrl,
  restoreQRCode,
  onCreateRestore,
  onCopyRestoreLink,
}: SessionSharingProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [restoreCopied, setRestoreCopied] = useState(false);

  // Auto-generate QR code and restore link when dialog opens
  useEffect(() => {
    if (isOpen && !restoreUrl && onCreateRestore) {
      onCreateRestore();
    }
  }, [isOpen]);

  const handleCopyRestoreLink = async () => {
    if (restoreUrl && onCopyRestoreLink) {
      const success = await onCopyRestoreLink(restoreUrl);
      if (success) {
        setRestoreCopied(true);
        setTimeout(() => setRestoreCopied(false), 2000);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-2 border-purple-200 hover:bg-purple-50 dark:border-purple-700 dark:hover:bg-purple-900/30"
        >
          <Smartphone className="w-4 h-4" />
          Beam to Another Device
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            Beam Your Session
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Scan the QR code or open the link on another device to restore your session data. No accounts needed — your data travels with you.
          </p>

          {/* Loading state while generating */}
          {!restoreUrl ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Generating your session link...
              </p>
            </div>
          ) : (
            <>
              {/* QR Code */}
              <div className="bg-gradient-to-br from-purple-50 to-green-50 dark:from-purple-900/20 dark:to-green-900/20 rounded-xl p-5 flex flex-col items-center">
                <p className="text-xs font-semibold text-purple-900 dark:text-purple-300 mb-3">
                  Scan on Another Device
                </p>
                <img
                  src={restoreQRCode}
                  alt="Restore QR Code"
                  className="w-52 h-52 border-2 border-purple-200 dark:border-purple-700 rounded-lg bg-white p-1"
                />
              </div>

              {/* Restore Link */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  Or share this link
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={restoreUrl}
                    readOnly
                    className="flex-1 px-3 py-2 text-sm border-2 border-purple-200 dark:border-purple-700 rounded-lg bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 truncate"
                  />
                  <Button
                    onClick={handleCopyRestoreLink}
                    size="sm"
                    className={`gap-2 shrink-0 ${
                      restoreCopied
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-purple-600 hover:bg-purple-700'
                    } text-white`}
                  >
                    {restoreCopied ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied!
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

              {/* How it works */}
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border-2 border-purple-100 dark:border-purple-800">
                <p className="text-xs text-purple-900 dark:text-purple-200">
                  <strong>How it works:</strong> Open this link on another device to restore your
                  contraction history and cumulative statistics. Data is merged with any existing
                  local data on the new device. No accounts, no cloud — just your data, beamed over.
                </p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
