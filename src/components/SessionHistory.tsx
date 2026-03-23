import { format } from 'date-fns';
import { Clock, Coffee, Brain, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { SessionRecord } from '@/hooks/usePomodoro';

interface SessionHistoryProps {
  history: SessionRecord[];
  onClear: () => void;
}

export function SessionHistory({ history, onClear }: SessionHistoryProps) {
  const todayHistory = history.filter(r => {
    const today = new Date();
    const d = new Date(r.completedAt);
    return d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear();
  });

  return (
    <Card className="bg-card border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Session History
          </CardTitle>
          {history.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-muted-foreground hover:text-destructive"
              onClick={onClear}
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {todayHistory.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Coffee className="h-8 w-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No sessions today yet.</p>
            <p className="text-xs mt-1 opacity-60">Start a focus session to begin tracking.</p>
          </div>
        ) : (
          <ScrollArea className="h-[240px] pr-3">
            <div className="space-y-2">
              {todayHistory.map(record => {
                const isWork = record.type === 'work';
                const Icon = isWork ? Brain : Coffee;
                const typeLabel = record.type === 'work'
                  ? 'Focus'
                  : record.type === 'short-break'
                    ? 'Short Break'
                    : 'Long Break';
                return (
                  <div
                    key={record.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary/80 transition-colors"
                  >
                    <div
                      className="flex items-center justify-center w-8 h-8 rounded-full shrink-0"
                      style={{
                        backgroundColor: isWork ? 'var(--tomato-dim)' : 'var(--green-dim)',
                        color: isWork ? 'var(--tomato)' : 'var(--green)',
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{typeLabel}</span>
                        {!record.wasCompleted && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">Skipped</span>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {record.durationMinutes} min
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {format(new Date(record.completedAt), 'h:mm a')}
                    </span>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
