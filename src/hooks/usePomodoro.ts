import { useState, useRef, useCallback, useEffect } from 'react';

export type SessionType = 'work' | 'short-break' | 'long-break';

export interface SessionRecord {
  id: string;
  type: SessionType;
  durationMinutes: number;
  completedAt: Date;
  wasCompleted: boolean;
}

export interface PomodoroSettings {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
}

export interface PomodoroState {
  timeLeft: number;
  totalTime: number;
  isRunning: boolean;
  sessionType: SessionType;
  sessionsCompleted: number;
  history: SessionRecord[];
  settings: PomodoroSettings;
}

const DEFAULT_SETTINGS: PomodoroSettings = {
  workMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
};

function loadHistory(): SessionRecord[] {
  try {
    const raw = localStorage.getItem('pomodoro-history');
    if (!raw) return [];
    return JSON.parse(raw).map((r: any) => ({ ...r, completedAt: new Date(r.completedAt) }));
  } catch {
    return [];
  }
}

function saveHistory(history: SessionRecord[]) {
  localStorage.setItem('pomodoro-history', JSON.stringify(history));
}

function loadSettings(): PomodoroSettings {
  try {
    const raw = localStorage.getItem('pomodoro-settings');
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings: PomodoroSettings) {
  localStorage.setItem('pomodoro-settings', JSON.stringify(settings));
}

export function usePomodoro() {
  const [settings, setSettingsState] = useState<PomodoroSettings>(loadSettings);
  const [sessionType, setSessionType] = useState<SessionType>('work');
  const [timeLeft, setTimeLeft] = useState(settings.workMinutes * 60);
  const [totalTime, setTotalTime] = useState(settings.workMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [history, setHistory] = useState<SessionRecord[]>(loadHistory);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartRef = useRef<number>(Date.now());

  const getSessionDuration = useCallback((type: SessionType, s: PomodoroSettings) => {
    switch (type) {
      case 'work': return s.workMinutes * 60;
      case 'short-break': return s.shortBreakMinutes * 60;
      case 'long-break': return s.longBreakMinutes * 60;
    }
  }, []);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const addRecord = useCallback((type: SessionType, wasCompleted: boolean, durationSeconds: number) => {
    const record: SessionRecord = {
      id: crypto.randomUUID(),
      type,
      durationMinutes: Math.round(durationSeconds / 60 * 10) / 10,
      completedAt: new Date(),
      wasCompleted,
    };
    setHistory(prev => {
      const next = [record, ...prev];
      saveHistory(next);
      return next;
    });
  }, []);

  const getNextSession = useCallback((currentType: SessionType, completed: number): SessionType => {
    if (currentType === 'work') {
      return (completed + 1) % settings.longBreakInterval === 0 ? 'long-break' : 'short-break';
    }
    return 'work';
  }, [settings.longBreakInterval]);

  const switchToSession = useCallback((type: SessionType, s?: PomodoroSettings) => {
    const effectiveSettings = s || settings;
    clearTimer();
    setIsRunning(false);
    setSessionType(type);
    const duration = getSessionDuration(type, effectiveSettings);
    setTimeLeft(duration);
    setTotalTime(duration);
    sessionStartRef.current = Date.now();
  }, [settings, clearTimer, getSessionDuration]);

  const start = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    sessionStartRef.current = Date.now();
  }, [isRunning]);

  const pause = useCallback(() => {
    setIsRunning(false);
    clearTimer();
  }, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setIsRunning(false);
    const duration = getSessionDuration(sessionType, settings);
    setTimeLeft(duration);
    setTotalTime(duration);
  }, [clearTimer, sessionType, settings, getSessionDuration]);

  const skip = useCallback(() => {
    const elapsed = totalTime - timeLeft;
    if (elapsed > 10) {
      addRecord(sessionType, false, elapsed);
    }
    if (sessionType === 'work') {
      setSessionsCompleted(prev => prev + 1);
    }
    const next = getNextSession(sessionType, sessionsCompleted);
    switchToSession(next);
  }, [totalTime, timeLeft, sessionType, sessionsCompleted, addRecord, getNextSession, switchToSession]);

  const updateSettings = useCallback((newSettings: PomodoroSettings) => {
    setSettingsState(newSettings);
    saveSettings(newSettings);
    const duration = getSessionDuration(sessionType, newSettings);
    if (!isRunning) {
      setTimeLeft(duration);
      setTotalTime(duration);
    }
  }, [sessionType, isRunning, getSessionDuration]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  useEffect(() => {
    if (!isRunning) {
      clearTimer();
      return;
    }
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearTimer();
          setIsRunning(false);
          addRecord(sessionType, true, totalTime);
          if (sessionType === 'work') {
            setSessionsCompleted(sc => {
              const newCount = sc + 1;
              const next = (newCount) % settings.longBreakInterval === 0 ? 'long-break' : 'short-break';
              setTimeout(() => switchToSession(next), 300);
              return newCount;
            });
          } else {
            setTimeout(() => switchToSession('work'), 300);
          }
          try {
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(sessionType === 'work' ? '🍅 Work session complete!' : '☕ Break is over!', {
                body: sessionType === 'work' ? 'Time for a break.' : 'Ready to focus again?',
              });
            }
          } catch {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return clearTimer;
  }, [isRunning, sessionType, totalTime, settings.longBreakInterval, clearTimer, addRecord, switchToSession]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const progress = totalTime > 0 ? (totalTime - timeLeft) / totalTime : 0;

  return {
    timeLeft,
    totalTime,
    isRunning,
    sessionType,
    sessionsCompleted,
    history,
    settings,
    progress,
    start,
    pause,
    reset,
    skip,
    switchToSession,
    updateSettings,
    clearHistory,
  };
}
