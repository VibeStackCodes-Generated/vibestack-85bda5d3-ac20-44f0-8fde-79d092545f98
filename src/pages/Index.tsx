import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { TimerRing } from '@/components/TimerRing';
import { TimerControls } from '@/components/TimerControls';
import { SessionSettings } from '@/components/SessionSettings';
import { SessionHistory } from '@/components/SessionHistory';
import { DailyStats } from '@/components/DailyStats';
import { usePomodoro } from '@/hooks/usePomodoro';

export default function Index() {
  const pomo = usePomodoro();

  useEffect(() => {
    const minutes = Math.floor(pomo.timeLeft / 60);
    const seconds = pomo.timeLeft % 60;
    const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    const emoji = pomo.sessionType === 'work' ? '🍅' : '☕';
    document.title = pomo.isRunning
      ? `${display} ${emoji} Pomodoro Focus`
      : 'Pomodoro Focus — Timer & Productivity Tracker';
  }, [pomo.timeLeft, pomo.isRunning, pomo.sessionType]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-2xl font-bold tracking-tight flex items-center justify-center gap-2">
            <span className="text-3xl">🍅</span>
            <span>Pomodoro Focus</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Stay focused. Take breaks. Get things done.</p>
        </motion.div>

        {/* Session Type Selector + Settings */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <SessionSettings
            settings={pomo.settings}
            isRunning={pomo.isRunning}
            sessionType={pomo.sessionType}
            onUpdateSettings={pomo.updateSettings}
            onSwitchSession={pomo.switchToSession}
          />
        </motion.div>

        {/* Timer Ring */}
        <motion.div
          className="flex justify-center my-10"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <TimerRing
            timeLeft={pomo.timeLeft}
            progress={pomo.progress}
            sessionType={pomo.sessionType}
            isRunning={pomo.isRunning}
          />
        </motion.div>

        {/* Controls */}
        <motion.div
          className="flex justify-center mb-10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <TimerControls
            isRunning={pomo.isRunning}
            sessionType={pomo.sessionType}
            onStart={pomo.start}
            onPause={pomo.pause}
            onReset={pomo.reset}
            onSkip={pomo.skip}
          />
        </motion.div>

        {/* Stats & History */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <DailyStats
            history={pomo.history}
            sessionsCompleted={pomo.sessionsCompleted}
          />
          <SessionHistory
            history={pomo.history}
            onClear={pomo.clearHistory}
          />
        </motion.div>
      </div>
    </div>
  );
}
