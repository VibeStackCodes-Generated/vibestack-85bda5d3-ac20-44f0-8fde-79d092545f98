import { useState } from 'react';
import { Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import type { PomodoroSettings, SessionType } from '@/hooks/usePomodoro';

interface SessionSettingsProps {
  settings: PomodoroSettings;
  isRunning: boolean;
  sessionType: SessionType;
  onUpdateSettings: (s: PomodoroSettings) => void;
  onSwitchSession: (type: SessionType) => void;
}

const PRESETS = [
  { label: '25 / 5', work: 25, short: 5, long: 15 },
  { label: '50 / 10', work: 50, short: 10, long: 30 },
  { label: '15 / 3', work: 15, short: 3, long: 10 },
];

export function SessionSettings({ settings, isRunning, sessionType, onUpdateSettings, onSwitchSession }: SessionSettingsProps) {
  const [draft, setDraft] = useState(settings);
  const [open, setOpen] = useState(false);

  const handleSave = () => {
    onUpdateSettings(draft);
    setOpen(false);
  };

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setDraft({
      ...draft,
      workMinutes: preset.work,
      shortBreakMinutes: preset.short,
      longBreakMinutes: preset.long,
    });
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        {(['work', 'short-break', 'long-break'] as SessionType[]).map(type => {
          const isActive = sessionType === type;
          const label = type === 'work' ? 'Focus' : type === 'short-break' ? 'Short Break' : 'Long Break';
          const activeClass = type === 'work'
            ? 'bg-tomato/20 text-tomato border-tomato/40'
            : 'bg-green/20 text-green border-green/40';
          return (
            <Button
              key={type}
              variant="outline"
              size="sm"
              disabled={isRunning}
              className={`rounded-full text-xs font-medium px-4 transition-all ${
                isActive ? activeClass : 'border-border/40 text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => onSwitchSession(type)}
            >
              {label}
            </Button>
          );
        })}

        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) setDraft(settings); }}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
              <Settings2 className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md bg-card border-border">
            <DialogHeader>
              <DialogTitle>Timer Settings</DialogTitle>
            </DialogHeader>

            <div className="space-y-5 py-4">
              <div>
                <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Presets</Label>
                <div className="flex gap-2">
                  {PRESETS.map(p => (
                    <Button
                      key={p.label}
                      variant="outline"
                      size="sm"
                      className="flex-1 text-xs"
                      onClick={() => applyPreset(p)}
                    >
                      {p.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="work" className="text-sm">Focus (min)</Label>
                  <Input
                    id="work"
                    type="number"
                    min={1}
                    max={120}
                    value={draft.workMinutes}
                    onChange={e => setDraft({ ...draft, workMinutes: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="short" className="text-sm">Short Break (min)</Label>
                  <Input
                    id="short"
                    type="number"
                    min={1}
                    max={60}
                    value={draft.shortBreakMinutes}
                    onChange={e => setDraft({ ...draft, shortBreakMinutes: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="long" className="text-sm">Long Break (min)</Label>
                  <Input
                    id="long"
                    type="number"
                    min={1}
                    max={60}
                    value={draft.longBreakMinutes}
                    onChange={e => setDraft({ ...draft, longBreakMinutes: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="interval" className="text-sm">Long Break Every</Label>
                  <Input
                    id="interval"
                    type="number"
                    min={2}
                    max={10}
                    value={draft.longBreakInterval}
                    onChange={e => setDraft({ ...draft, longBreakInterval: Math.max(2, parseInt(e.target.value) || 4) })}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
              </DialogClose>
              <Button onClick={handleSave} className="bg-tomato hover:bg-tomato/90 text-white">
                Save Settings
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
