'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Check, Pause, Play, RotateCcw, Save, X } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';
import { addStudySession } from '@/lib/db';
import { generateId } from '@/lib/utils';
import { useStepifyStore } from '@/store/useStepifyStore';

function playCompletionChime(ctxRef: React.MutableRefObject<AudioContext | null>) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = ctxRef.current || new AudioCtx();
    ctxRef.current = ctx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.14;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.72);
    });
  } catch {
    // Ignore audio restriction errors
  }
}

export function FocusWidget() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sessionStartedAtRef = useRef<number | null>(null);

  const focus = useStepifyStore((s) => s.focus);
  const categories = useStepifyStore((s) => s.categories);
  const setFocusMode = useStepifyStore((s) => s.setFocusMode);
  const toggleFocusRunning = useStepifyStore((s) => s.toggleFocusRunning);
  const tickFocusTimer = useStepifyStore((s) => s.tickFocusTimer);
  const resetFocusTimer = useStepifyStore((s) => s.resetFocusTimer);
  const closeFocus = useStepifyStore((s) => s.closeFocus);
  const toggleTask = useStepifyStore((s) => s.toggleTask);
  const logTaskMinutes = useStepifyStore((s) => s.logTaskMinutes);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const category = categories.find((c) => c.id === focus.categoryId) || null;
  const task = category?.tasks.find((t) => t.id === focus.taskId) || null;

  const persistSession = useCallback(
    (durationMinutes: number, mode: 'focus' | 'break', roadmapId: string, taskId: string) => {
      const safeMins = Math.max(1, Math.round(durationMinutes));
      const endedAt = Date.now();
      const startedAt = sessionStartedAtRef.current ?? Math.max(0, endedAt - safeMins * 60_000);
      sessionStartedAtRef.current = null;

      void addStudySession({
        id: generateId('sess'),
        roadmapId,
        taskId,
        startedAt,
        endedAt,
        durationMinutes: safeMins,
        mode,
      });

      if (mode === 'focus') {
        logTaskMinutes(roadmapId, taskId, safeMins);
      }
    },
    [logTaskMinutes]
  );

  // Reset session start marker when switching tasks or modes cleanly
  useEffect(() => {
    sessionStartedAtRef.current = null;
  }, [focus.taskId, focus.categoryId, focus.mode]);

  useEffect(() => {
    if (focus.isRunning && sessionStartedAtRef.current === null) {
      sessionStartedAtRef.current = Date.now();
    }
  }, [focus.isRunning]);

  useEffect(() => {
    if (!focus.isRunning) return;
    const interval = setInterval(() => {
      const completedNow = tickFocusTimer();
      if (completedNow) {
        const completedMinutes = Math.max(1, Math.round(focus.durationSec / 60));
        if (category && task) {
          persistSession(completedMinutes, focus.mode, category.id, task.id);
        }

        playCompletionChime(audioCtxRef);
        const msg =
          focus.mode === 'focus'
            ? `Focus session complete (${completedMinutes}m logged)! Take a 5-minute break.`
            : 'Break finished! Ready for the next focus sprint.';
        pushToast({ message: msg, type: 'success' });

        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification('Stepify Focus Timer', { body: msg });
          } catch {
            // Ignore browser notification errors
          }
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [
    focus.isRunning,
    focus.mode,
    focus.durationSec,
    category,
    task,
    tickFocusTimer,
    persistSession,
    pushToast,
  ]);

  const mins = String(Math.floor(focus.remainingSec / 60)).padStart(2, '0');
  const secs = String(focus.remainingSec % 60).padStart(2, '0');
  const elapsedSec = Math.max(0, focus.durationSec - focus.remainingSec);
  const elapsedMinutes = Math.floor(elapsedSec / 60);
  const canManualSave = focus.mode === 'focus' && elapsedMinutes >= 1;
  const elapsedPct =
    focus.durationSec > 0
      ? Math.min(100, Math.max(0, (elapsedSec / focus.durationSec) * 100))
      : 0;

  const requestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      pushToast({ message: 'Browser notifications are not supported here.', type: 'info' });
      return;
    }
    const perm = await Notification.requestPermission();
    pushToast({
      message:
        perm === 'granted'
          ? 'Desktop alerts enabled for timer completion.'
          : 'Notification permission not granted.',
      type: perm === 'granted' ? 'success' : 'info',
    });
  };

  return (
    <AnimatePresence>
      {task && category && (
        <motion.aside
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.16 }}
          className="fixed bottom-4 left-4 right-4 z-50 rounded-lg p-3.5 shadow-2xl sm:left-auto sm:right-5 sm:bottom-5 sm:w-[288px]"
          style={{
            backgroundColor: 'var(--bg-sidebar)',
            border: '1px solid var(--border-subtle)',
          }}
          aria-label="Focus Pomodoro Timer"
        >
          <div className="flex items-center justify-between gap-2">
            <div
              className="inline-flex rounded-md p-0.5"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              {(['focus', 'break'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFocusMode(m)}
                  className="rounded-[4px] px-2 py-0.5 text-[11px] font-medium transition-colors"
                  style={{
                    backgroundColor: focus.mode === m ? 'var(--bg-surface-hover)' : 'transparent',
                    color: focus.mode === m ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {m === 'focus' ? 'Focus 25m' : 'Break 5m'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={requestNotifications}
                className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                title="Enable browser completion alert"
                aria-label="Enable browser notification"
              >
                <Bell className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  sessionStartedAtRef.current = null;
                  closeFocus();
                }}
                className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                aria-label="Close focus timer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{
                backgroundColor: focus.isRunning ? 'var(--accent-emerald)' : 'var(--text-muted)',
              }}
            />
            <span
              dir="auto"
              className="truncate text-xs font-medium text-[var(--text-secondary)]"
            >
              {task.title}
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between">
            <span className="font-mono-num text-[28px] font-semibold tracking-tight text-[var(--text-primary)]">
              {mins}:{secs}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleFocusRunning}
                className="btn-primary grid h-8 w-8 place-items-center rounded-full"
                aria-label={focus.isRunning ? 'Pause timer' : 'Start timer'}
              >
                {focus.isRunning ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="h-3.5 w-3.5 translate-x-0.5 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  sessionStartedAtRef.current = null;
                  resetFocusTimer();
                }}
                className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                title="Reset timer"
                aria-label="Reset timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-3 h-[2px] w-full overflow-hidden bg-white/10">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${elapsedPct}%`,
                backgroundColor: 'var(--accent-emerald)',
              }}
            />
          </div>

          <div className="mt-3 flex items-center gap-1.5">
            {canManualSave && (
              <button
                type="button"
                onClick={() => {
                  persistSession(elapsedMinutes, 'focus', category.id, task.id);
                  resetFocusTimer();
                  pushToast({
                    message: `Saved ${elapsedMinutes}m focus session`,
                    type: 'success',
                  });
                }}
                className="flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-subtle)]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
                title={`Log ${elapsedMinutes}m focus session to study history`}
              >
                <Save className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
                <span className="font-mono-num">Save {elapsedMinutes}m</span>
              </button>
            )}

            <button
              type="button"
              disabled={task.completed}
              onClick={() => {
                toggleTask(category.id, task.id);
                pushToast({ message: 'Task completed!', type: 'success' });
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors disabled:opacity-45"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <Check className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
              <span>{task.completed ? 'Completed' : 'Mark Done'}</span>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
