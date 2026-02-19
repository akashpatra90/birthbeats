
import { render, screen, fireEvent } from '@testing-library/react';
import { SharedSessionView } from './SharedSessionView';
import { SessionRecord } from '@/hooks/useStatisticalDatabase';
import { describe, it, expect, vi } from 'vitest';

// Mock dependencies
vi.mock('lucide-react', () => ({
    Heart: () => <div data-testid="heart-icon" />,
}));
vi.mock('@/components/ui/button', () => ({
    Button: ({ children, onClick, 'aria-label': ariaLabel }: any) => (
        <button onClick={onClick} aria-label={ariaLabel}>{children}</button>
    ),
}));
vi.mock('@/components/History', () => ({
    History: ({ contractions, stats }: any) => (
        <div data-testid="history-component">
            <span data-testid="history-total">{stats.total}</span>
            <span data-testid="history-average">{stats.average}</span>
            <span data-testid="history-count">{contractions.length}</span>
        </div>
    ),
}));

describe('SharedSessionView', () => {
    const mockSessionId = 'sess_123';
    const mockSession: SessionRecord = {
        sessionId: mockSessionId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        contractions: [
            { duration: 60, timestamp: new Date().toISOString() },
            { duration: 120, timestamp: new Date().toISOString() },
        ],
        stats: {
            total: 2,
            averageDuration: 90,
            minDuration: 60,
            maxDuration: 120,
            frequency: 2.0,
        },
    };

    const getSessionById = vi.fn();
    const onClose = vi.fn();

    it('renders null if no sharedSessionId is provided', () => {
        const { container } = render(
            <SharedSessionView
                sharedSessionId={null}
                getSessionById={getSessionById}
                onClose={onClose}
            />
        );
        expect(container.firstChild).toBeNull();
    });

    it('renders "Session not found" state if session does not exist', () => {
        getSessionById.mockReturnValue(undefined);
        render(
            <SharedSessionView
                sharedSessionId={mockSessionId}
                getSessionById={getSessionById}
                onClose={onClose}
            />
        );
        expect(screen.getByText('Session not found or expired')).toBeInTheDocument();
        expect(getSessionById).toHaveBeenCalledWith(mockSessionId);
    });

    it('renders session data when session exists', () => {
        getSessionById.mockReturnValue(mockSession);
        render(
            <SharedSessionView
                sharedSessionId={mockSessionId}
                getSessionById={getSessionById}
                onClose={onClose}
            />
        );

        expect(screen.getByText('Shared Session View')).toBeInTheDocument();
        expect(screen.getByText(mockSessionId, { exact: false })).toBeInTheDocument();

        // Check if History component is rendered with correct data
        expect(screen.getByTestId('history-component')).toBeInTheDocument();
        expect(screen.getByTestId('history-total')).toHaveTextContent('2');
        expect(screen.getByTestId('history-average')).toHaveTextContent('90');
        expect(screen.getByTestId('history-count')).toHaveTextContent('2');
    });

    it('calls onClose when Close button is clicked', () => {
        getSessionById.mockReturnValue(mockSession);
        render(
            <SharedSessionView
                sharedSessionId={mockSessionId}
                getSessionById={getSessionById}
                onClose={onClose}
            />
        );

        fireEvent.click(screen.getByText('Close'));
        expect(onClose).toHaveBeenCalled();
    });

    it('Close button has accessible label', () => {
        getSessionById.mockReturnValue(mockSession);
        render(
            <SharedSessionView
                sharedSessionId={mockSessionId}
                getSessionById={getSessionById}
                onClose={onClose}
            />
        );

        expect(screen.getByLabelText('Close shared session view')).toBeInTheDocument();
    });
});
