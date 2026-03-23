import { motion } from 'framer-motion';
import type { SessionType } from '@/hooks/usePomodoro';

interface TimerRingProps {
  timeLeft: number;
  progress: number;
  sessionType: SessionType;
  isRunning: boolean;
}

export function TimerRing({ timeLeft, progress, sessionType, isRunning }: TimerRingProps) {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const size = 320;
  const strokeWidth = 8;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const isWork = sessionType === 'work';
  const strokeColor = isWork ? 'var(--tomato)' : 'var(--green)';
  const trackColor = isWork ? 'var(--tomato-dim)' : 'var(--green-dim)';
  const glowColor = isWork ? 'rgba(229, 77, 46, 0.3)' : 'rgba(48, 164, 108, 0.3)';

  const sessionLabel = sessionType === 'work'
    ? 'FOCUS'
    : sessionType === 'short-break'
      ? 'SHORT BREAK'
      : 'LONG BREAK';

  return (
    <div className="relative flex items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 drop-shadow-lg"
        style={{ filter: isRunning ? `drop-shadow(0 0 20px ${glowColor})` : undefined }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.5, ease: 'linear' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-xs font-semibold tracking-[0.25em] uppercase mb-2 opacity-70"
          style={{ color: strokeColor }}
        >
          {sessionLabel}
        </span>
        <span className="text-7xl font-mono font-bold tracking-tight text-foreground">
          {display}
        </span>
        {isRunning && (
          <motion.div
            className="mt-3 flex items-center gap-1.5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: strokeColor }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="text-xs text-muted-foreground font-medium">Running</span>
          </motion.div>
        )}
      </div>
    </div>
  );
}
