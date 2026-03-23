import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SessionType } from '@/hooks/usePomodoro';

interface TimerControlsProps {
  isRunning: boolean;
  sessionType: SessionType;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSkip: () => void;
}

export function TimerControls({ isRunning, sessionType, onStart, onPause, onReset, onSkip }: TimerControlsProps) {
  const isWork = sessionType === 'work';
  const accentClass = isWork
    ? 'bg-tomato hover:bg-tomato/90 text-white'
    : 'bg-green hover:bg-green/90 text-white';

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        size="icon"
        className="h-12 w-12 rounded-full border-border/50 hover:bg-secondary"
        onClick={onReset}
        title="Reset"
      >
        <RotateCcw className="h-5 w-5" />
      </Button>

      {isRunning ? (
        <Button
          size="lg"
          className={`h-14 w-32 rounded-full text-base font-semibold ${accentClass}`}
          onClick={onPause}
        >
          <Pause className="h-5 w-5 mr-2" />
          Pause
        </Button>
      ) : (
        <Button
          size="lg"
          className={`h-14 w-32 rounded-full text-base font-semibold ${accentClass}`}
          onClick={onStart}
        >
          <Play className="h-5 w-5 mr-2" />
          Start
        </Button>
      )}

      <Button
        variant="outline"
        size="icon"
        className="h-12 w-12 rounded-full border-border/50 hover:bg-secondary"
        onClick={onSkip}
        title="Skip"
      >
        <SkipForward className="h-5 w-5" />
      </Button>
    </div>
  );
}
