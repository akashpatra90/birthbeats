import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface TimerProps {
  onComplete: (duration: number) => void;
}

export function Timer({ onComplete }: TimerProps) {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const stopAndSave = () => {
    setIsRunning(false);
    if (seconds > 0) {
      onComplete(seconds);
      setSeconds(0);
    }
  };

  const reset = () => {
    setIsRunning(false);
    setSeconds(0);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center gap-8">
      {/* Timer Display */}
      <div className="relative">
        {/* Outer glow effect */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-orange-200/30 to-amber-200/30 blur-2xl" />
        
        {/* Timer circle background */}
        <div className="relative w-64 h-64 rounded-full bg-gradient-to-br from-white to-orange-50 shadow-2xl flex items-center justify-center border-2 border-orange-100/50">
          {/* Pulsing animation when running */}
          {isRunning && (
            <div className="absolute inset-0 rounded-full bg-orange-100/20 animate-pulse" />
          )}
          
          {/* Time display */}
          <div className="text-center z-10">
            <div className="text-7xl font-bold text-orange-600 font-mono tracking-tighter">
              {formatTime(seconds)}
            </div>
            <div className="text-sm text-amber-700/60 mt-2 font-medium">
              {isRunning ? 'Contracting...' : 'Ready'}
            </div>
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex gap-4">
        <Button
          onClick={toggleTimer}
          size="lg"
          className={`rounded-full w-16 h-16 flex items-center justify-center transition-all ${
            isRunning
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
        </Button>

        <Button
          onClick={stopAndSave}
          size="lg"
          className="rounded-full px-8 bg-orange-500 hover:bg-orange-600 text-white font-semibold"
          disabled={seconds === 0}
        >
          Save
        </Button>

        <Button
          onClick={reset}
          size="lg"
          variant="outline"
          className="rounded-full w-16 h-16 flex items-center justify-center border-2 border-gray-300 hover:bg-gray-100"
        >
          <RotateCcw className="w-6 h-6" />
        </Button>
      </div>

      {/* Info text */}
      <p className="text-sm text-gray-600 text-center max-w-sm">
        {seconds === 0
          ? 'Press play to start timing a contraction'
          : 'Press save when the contraction ends'}
      </p>
    </div>
  );
}
