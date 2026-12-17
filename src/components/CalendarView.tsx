import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RotateCcw,
  Clock,
  Award,
  Layers,
  Sparkles,
  Lock,
} from 'lucide-react';
import { Roadmap, DailyStudyLog, Task } from '../types';
import { getRoadmapUnlockedDays, unlockRoadmapDay } from '../lib/storage';

interface CalendarViewProps {
  roadmap: Roadmap;
  studyLogs: DailyStudyLog[];
  onOpenLesson: (task: Task) => void;
  onToggleTask: (taskId: string, completed: boolean) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  roadmap,
  studyLogs,
  onOpenLesson,
  onToggleTask,
}) => {
  // Collect all days across stages
  const allDays = roadmap.stages.flatMap((s) =>
    s.weeks.flatMap((w) =>
      w.days.map((d) => ({
        ...d,
        stageTitle: s.title,
        weekNumber: w.weekNumber,
      }))
    )
  );

  const [unlockedDays, setUnlockedDays] = useState<number[]>(() =>
    getRoadmapUnlockedDays(roadmap.id)
  );

  const isDayIdxCompleted = (idx: number): boolean => {
    const item = allDays[idx];
    if (!item || !item.tasks || item.tasks.length === 0) return false;
    return item.tasks.every((t) => t.completed);
  };

  const areAllPrecedingDaysCompleted = (idx: number): boolean => {
    if (idx <= 0) return true;
    for (let i = 0; i < idx; i++) {
      if (!isDayIdxCompleted(i)) return false;
    }
    return true;
  };

  const isDayIdxUnlocked = (idx: number): boolean => {
    if (idx === 0) return true;
    if (unlockedDays.includes(idx)) return true;
    return false;
  };

  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const selectedDay = allDays[selectedDayIdx] || allDays[0];
  const isSelectedDayLocked = !isDayIdxUnlocked(selectedDayIdx);
  const canUnlockSelectedDay = areAllPrecedingDaysCompleted(selectedDayIdx);

  const handleUnlockDay = (idx: number) => {
    unlockRoadmapDay(roadmap.id, idx);
    setUnlockedDays(getRoadmapUnlockedDays(roadmap.id));
    setSelectedDayIdx(idx);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <CalendarIcon className="w-4 h-4" />
            <span>Master Schedule & Study Calendar</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            Curriculum Schedule & Deadlines
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Navigate daily structured sessions, planned revision checkpoints, and end-of-week exams.
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-zinc-500 block">Total Curriculum Days</span>
          <span className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            {allDays.length} Days
          </span>
        </div>
      </div>

      {/* Calendar Grid & Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Days List Navigator */}
        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Daily Sessions Timeline
          </h3>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {allDays.map((d, idx) => {
              const isSelected = idx === selectedDayIdx;
              const isAllDone = isDayIdxCompleted(idx);
              const isUnlocked = isDayIdxUnlocked(idx);
              const isLocked = !isUnlocked;

              return (
                <button
                  key={`${d.dayNumber}-${idx}`}
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`w-full p-3 rounded-xl text-left border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 ring-1 ring-indigo-500'
                      : isLocked
                      ? 'border-zinc-200/60 dark:border-zinc-800/60 bg-zinc-50/50 dark:bg-zinc-900/40 text-zinc-400'
                      : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
                        isAllDone
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          : isLocked
                          ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                          : d.isRevisionDay
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      D{d.dayNumber}
                    </div>

                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {d.dateStr}
                      </div>
                      <span className="text-[10px] text-zinc-500">
                        Week {d.weekNumber} • {d.tasks.length} task(s)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isLocked && <Lock className="w-3.5 h-3.5 text-zinc-400" />}
                    {d.isRevisionDay && !isLocked && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
                        Revision
                      </span>
                    )}
                    {isAllDone && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Expanded Detail Card */}
        {selectedDay && (
          <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                    Day {selectedDay.dayNumber} (Week {selectedDay.weekNumber})
                  </span>
                  {isSelectedDayLocked && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Locked
                    </span>
                  )}
                  {selectedDay.isRevisionDay && !isSelectedDayLocked && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 flex items-center gap-1">
                      <RotateCcw className="w-3 h-3" />
                      Smart Revision Day
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
                  {selectedDay.dateStr}
                </h2>
                <p className="text-xs text-zinc-500">{selectedDay.stageTitle}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedDayIdx((p) => Math.max(0, p - 1))}
                  disabled={selectedDayIdx === 0}
                  className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedDayIdx((p) => Math.min(allDays.length - 1, p + 1))}
                  disabled={selectedDayIdx === allDays.length - 1}
                  className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {isSelectedDayLocked ? (
              <div className="p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-850/60 border border-zinc-200 dark:border-zinc-750 text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  Day {selectedDay.dayNumber} is Locked
                </h4>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                  Complete previous curriculum days to unlock this session and its study materials.
                </p>
                {canUnlockSelectedDay && (
                  <button
                    onClick={() => handleUnlockDay(selectedDayIdx)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Unlock This Day Now</span>
                  </button>
                )}
              </div>
            ) : (
              /* Scheduled Tasks for Day */
              <div className="space-y-3">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Target Lessons & Action Items:
              </h4>

              {selectedDay.tasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border transition-all ${
                    task.completed
                      ? 'bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 opacity-80'
                      : 'bg-white dark:bg-zinc-850 border-zinc-200 dark:border-zinc-700 hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => onToggleTask(task.id, !task.completed)}
                      className="mt-0.5 text-zinc-400 hover:text-emerald-600 transition-colors shrink-0"
                    >
                      <CheckCircle2
                        className={`w-5 h-5 ${
                          task.completed ? 'text-emerald-500' : 'text-zinc-300 dark:text-zinc-700'
                        }`}
                      />
                    </button>

                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-bold ${
                            task.completed ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          {task.title}
                        </span>
                        <span className="text-[10px] font-semibold text-zinc-500 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-sky-500" />
                          {task.estimatedMinutes}m
                        </span>
                      </div>

                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {task.description}
                      </p>

                      <div className="pt-2">
                        <button
                          onClick={() => onOpenLesson(task)}
                          className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          View Study Guide & Flashcards →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
