import { useMemo } from 'react';
import { Brain, Coffee, Target, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { SessionRecord } from '@/hooks/usePomodoro';

interface DailyStatsProps {
  history: SessionRecord[];
  sessionsCompleted: number;
}

export function DailyStats({ history, sessionsCompleted }: DailyStatsProps) {
  const todayRecords = useMemo(() => {
    const today = new Date();
    return history.filter(r => {
      const d = new Date(r.completedAt);
      return d.getDate() === today.getDate() &&
        d.getMonth() === today.getMonth() &&
        d.getFullYear() === today.getFullYear();
    });
  }, [history]);

  const stats = useMemo(() => {
    const workRecords = todayRecords.filter(r => r.type === 'work');
    const breakRecords = todayRecords.filter(r => r.type !== 'work');
    const totalFocusMin = workRecords.reduce((sum, r) => sum + r.durationMinutes, 0);
    const totalBreakMin = breakRecords.reduce((sum, r) => sum + r.durationMinutes, 0);
    const totalMin = totalFocusMin + totalBreakMin;
    const workRatio = totalMin > 0 ? totalFocusMin / totalMin : 0;
    const completedSessions = workRecords.filter(r => r.wasCompleted).length;

    return {
      totalFocusMin: Math.round(totalFocusMin),
      totalBreakMin: Math.round(totalBreakMin),
      completedSessions,
      workRatio,
      totalSessions: todayRecords.length,
    };
  }, [todayRecords]);

  const formatTime = (min: number) => {
    if (min < 60) return `${min}m`;
    const h = Math.floor(min / 60);
    const m = min % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <Card className="bg-card border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          Today's Stats
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 rounded-lg bg-tomato-dim/30">
            <Brain className="h-5 w-5 mx-auto mb-1.5" style={{ color: 'var(--tomato)' }} />
            <div className="text-xl font-bold" style={{ color: 'var(--tomato)' }}>
              {formatTime(stats.totalFocusMin)}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Focus Time</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-green-dim/30">
            <Coffee className="h-5 w-5 mx-auto mb-1.5" style={{ color: 'var(--green)' }} />
            <div className="text-xl font-bold" style={{ color: 'var(--green)' }}>
              {formatTime(stats.totalBreakMin)}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Break Time</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-secondary/80">
            <Target className="h-5 w-5 mx-auto mb-1.5 text-foreground/70" />
            <div className="text-xl font-bold text-foreground">
              {stats.completedSessions}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Sessions</div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground font-medium">Work / Break Ratio</span>
            <span className="text-xs text-muted-foreground">
              {stats.totalFocusMin + stats.totalBreakMin > 0
                ? `${Math.round(stats.workRatio * 100)}% focus`
                : 'No data'}
            </span>
          </div>
          <div className="h-3 rounded-full bg-secondary overflow-hidden flex">
            {stats.totalFocusMin + stats.totalBreakMin > 0 ? (
              <>
                <div
                  className="h-full rounded-l-full transition-all duration-500"
                  style={{
                    width: `${stats.workRatio * 100}%`,
                    backgroundColor: 'var(--tomato)',
                    minWidth: stats.workRatio > 0 ? '4px' : '0',
                  }}
                />
                <div
                  className="h-full rounded-r-full transition-all duration-500"
                  style={{
                    width: `${(1 - stats.workRatio) * 100}%`,
                    backgroundColor: 'var(--green)',
                    minWidth: (1 - stats.workRatio) > 0 ? '4px' : '0',
                  }}
                />
              </>
            ) : (
              <div className="h-full w-full bg-secondary" />
            )}
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--tomato)' }} />
              <span className="text-[11px] text-muted-foreground">Focus</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--green)' }} />
              <span className="text-[11px] text-muted-foreground">Break</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-1 pt-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] transition-all"
              style={{
                borderColor: i < sessionsCompleted % 4 || (sessionsCompleted > 0 && sessionsCompleted % 4 === 0 && i < 4)
                  ? 'var(--tomato)'
                  : 'var(--border)',
                backgroundColor: i < sessionsCompleted % 4 || (sessionsCompleted > 0 && sessionsCompleted % 4 === 0 && i < 4)
                  ? 'var(--tomato)'
                  : 'transparent',
                color: i < sessionsCompleted % 4 || (sessionsCompleted > 0 && sessionsCompleted % 4 === 0 && i < 4)
                  ? 'white'
                  : 'var(--muted-foreground)',
              }}
            >
              {i + 1}
            </div>
          ))}
          <span className="text-[11px] text-muted-foreground ml-2">until long break</span>
        </div>
      </CardContent>
    </Card>
  );
}
