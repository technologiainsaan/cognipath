import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Clock,
  CheckCircle2,
  Sparkles,
  Flame,
  Volume2,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface FocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMinutes?: number;
  taskTitle?: string;
  onLogStudySession: (minutes: number) => void;
}

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  isOpen,
  onClose,
  initialMinutes = 25,
  taskTitle = 'Deep Focus Study Session',
  onLogStudySession,
}) => {
  const [totalSeconds, setTotalSeconds] = useState<number>(initialMinutes * 60);
  const [secondsLeft, setSecondsLeft] = useState<number>(initialMinutes * 60);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [sessionCompleted, setSessionCompleted] = useState<boolean>(false);

  useEffect(() => {
    setTotalSeconds(initialMinutes * 60);
    setSecondsLeft(initialMinutes * 60);
    setIsActive(false);
    setSessionCompleted(false);
  }, [initialMinutes, isOpen]);

  useEffect(() => {
    let interval: any = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && secondsLeft === 0) {
      setIsActive(false);
      setSessionCompleted(true);
      const minutesSpent = Math.round(totalSeconds / 60);
      onLogStudySession(minutesSpent);
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
    return () => clearInterval(interval);
  }, [isActive, secondsLeft, totalSeconds]);

  if (!isOpen) return null;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const progressPercent = Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100);

  const setDuration = (mins: number) => {
    setIsActive(false);
    setSessionCompleted(false);
    setTotalSeconds(mins * 60);
    setSecondsLeft(mins * 60);
  };

  const handleFinishEarly = () => {
    const elapsedMinutes = Math.max(1, Math.round((totalSeconds - secondsLeft) / 60));
    onLogStudySession(elapsedMinutes);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 text-center">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
            <Clock className="w-4 h-4" />
            <span>Deep Work Focus Chamber</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate px-4">
            {taskTitle}
          </h3>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            Eliminate distractions and immerse in active recall.
          </p>
        </div>

        {/* Circular Timer Display */}
        <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-zinc-100 dark:stroke-zinc-800 fill-none"
              strokeWidth="6"
            />
            <circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-indigo-600 fill-none transition-all duration-300 stroke-linecap-round"
              strokeWidth="6"
              strokeDasharray="276.46"
              strokeDashoffset={276.46 - (276.46 * progressPercent) / 100}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1">
            <span className="text-4xl font-mono font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {isActive ? 'Active Focus' : sessionCompleted ? 'Completed' : 'Paused'}
            </span>
          </div>
        </div>

        {/* Preset Presets */}
        <div className="flex items-center justify-center gap-2">
          {[15, 25, 45, 60].map((m) => (
            <button
              key={m}
              onClick={() => setDuration(m)}
              className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                totalSeconds === m * 60
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        {/* Play / Pause / Reset Controls */}
        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            onClick={() => {
              setSecondsLeft(totalSeconds);
              setIsActive(false);
            }}
            className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 transition-colors"
            title="Reset"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsActive(!isActive)}
            className="px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2"
          >
            {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
            <span>{isActive ? 'Pause' : 'Start Focus'}</span>
          </button>
        </div>

        {/* Save & Finish Early */}
        {secondsLeft < totalSeconds && (
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={handleFinishEarly}
              className="text-xs font-semibold text-zinc-500 hover:text-indigo-600"
            >
              Log current progress & finish
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
