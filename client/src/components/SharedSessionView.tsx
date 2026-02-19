import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SessionRecord } from '@/hooks/useStatisticalDatabase';
import { History } from '@/components/History';

interface SharedSessionViewProps {
    sharedSessionId: string | null;
    getSessionById: (id: string) => SessionRecord | undefined;
    onClose: () => void;
}

export function SharedSessionView({
    sharedSessionId,
    getSessionById,
    onClose,
}: SharedSessionViewProps) {
    if (!sharedSessionId) return null;

    const sharedSession = getSessionById(sharedSessionId);

    if (!sharedSession) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
                <div className="text-center space-y-4">
                    <Heart className="w-12 h-12 mx-auto text-orange-500 opacity-50" />
                    <p className="text-gray-600 dark:text-gray-300">Session not found or expired</p>
                    <Button
                        onClick={onClose}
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
                            onClick={onClose}
                            variant="outline"
                            className="gap-2"
                            aria-label="Close shared session view"
                        >
                            Close
                        </Button>
                    </div>
                    <p className="text-center text-sm text-gray-600 dark:text-gray-300">
                        Viewing shared contraction data
                    </p>
                </div>
            </header>

            <main className="container py-8 h-[calc(100vh-140px)] flex flex-col">
                <div className="max-w-2xl mx-auto w-full space-y-6 flex-1 flex flex-col">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-orange-100/50 dark:border-slate-700/50 p-6">
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                            Session Data
                        </h2>
                        <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                            <p><strong>Session ID:</strong> {sharedSession.sessionId}</p>
                            <p><strong>Created:</strong> {new Date(sharedSession.createdAt).toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="flex-1 min-h-0">
                        <History
                            contractions={sharedSession.contractions.map((c, i) => ({
                                id: `shared-${i}`,
                                duration: c.duration,
                                timestamp: c.timestamp,
                            }))}
                            stats={{
                                total: sharedSession.stats.total,
                                average: sharedSession.stats.averageDuration,
                                frequency: sharedSession.stats.frequency,
                                lastContraction: sharedSession.contractions.length > 0
                                    ? {
                                        id: 'last',
                                        duration: sharedSession.contractions[sharedSession.contractions.length - 1].duration,
                                        timestamp: sharedSession.contractions[sharedSession.contractions.length - 1].timestamp
                                    }
                                    : null
                            }}
                            readOnly={true}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}
