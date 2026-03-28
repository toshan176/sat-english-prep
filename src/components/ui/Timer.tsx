"use client";

import { useEffect, useRef, useState } from "react";

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface TimerProps {
  initialSeconds: number;
  onExpire?: () => void;
  running: boolean;
  className?: string;
}

export function Timer({ initialSeconds, onExpire, running, className = "" }: TimerProps) {
  const [left, setLeft] = useState(initialSeconds);
  const fired = useRef(false);

  useEffect(() => {
    setLeft(initialSeconds);
    fired.current = false;
  }, [initialSeconds]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setLeft((x) => {
        if (x <= 1) {
          if (!fired.current) {
            fired.current = true;
            onExpire?.();
          }
          return 0;
        }
        return x - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, onExpire]);

  const urgent = left <= 120;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-sm font-semibold ${
        urgent
          ? "border-danger/40 bg-red-50 text-danger dark:bg-red-950/50 dark:text-red-300"
          : "border-ink-200 bg-white text-ink-800 dark:border-ink-600 dark:bg-ink-900 dark:text-ink-200"
      } ${className}`}
      role="timer"
      aria-live="polite"
    >
      <span className="text-xs font-sans font-medium text-ink-500 dark:text-ink-400">Time</span>
      {formatTime(left)}
    </div>
  );
}
