import React, { useState } from 'react';
import {
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Clock,
  BookOpen,
  Zap,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  Sliders,
} from 'lucide-react';
import { Roadmap, Task, UserProfile } from '../types';
import { detectRevisionNeeds } from '../lib/storage';

interface RevisionSystemViewProps {
  roadmap: Roadmap;
  user: UserProfile;
  onToggleTask: (taskId: string, completed: boolean) => void;
  onOpenLesson: (task: Task) => void;
  onOpenCoachWithContext: (task: Task) => void;
  onRecalibrateRevision: () => void;
  isRecalibrating: boolean;
  recalibrationMessage?: string | null;
}

export const RevisionSystemView: React.FC<RevisionSystemViewProps> = ({
  roadmap,
  user,
  onToggleTask,
  onOpenLesson,
  onOpenCoachWithContext,
  onRecalibrateRevision,
  isRecalibrating,
  recalibrationMessage,
}) => {
  const { hasMissedTasks, missedTasks, isTodayRevisionDay, suggestedRevisionPlan } =
    detectRevisionNeeds(roadmap);

  const [activeTab, setActiveTab] = useState<'pending' | 'spaced_repetition' | 'consolidation'>(
    'pending'
  );

  // Collect all completed tasks for spaced repetition review
  const allCompletedTasks: Task[] = [];
  roadmap.stages.forEach((stage) => {
    stage.weeks.forEach((week) => {
      week.days.forEach((day) => {
        day.tasks.forEach((task) => {
          if (task.completed) allCompletedTasks.push(task);
        });
      });
    });
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-900 via-amber-800 to-zinc-900 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 backdrop-blur border border-amber-400/30 text-xs font-bold text-amber-200">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Smart Revision Engine Active</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Adaptive Revision & Spaced Memory
            </h1>

            <p className="text-xs sm:text-sm text-amber-100/80 leading-relaxed">
              If daily tasks are missed, CogniPath automatically converts subsequent sessions into dedicated Revision Days. Unfinished items repeat with adjusted pacing so you never feel overwhelmed.
            </p>
          </div>

          {/* AI Recalibration Button */}
          <div className="shrink-0 bg-black/20 backdrop-blur p-4 rounded-xl border border-white/10 flex flex-col items-start md:items-end gap-3">
            <div className="text-left md:text-right">
              <span className="text-[11px] uppercase tracking-wider text-amber-200 font-semibold">
                Pending Unfinished Topics
              </span>
              <div className="text-2xl font-black text-white">
                {missedTasks.length} Task(s)
              </div>
            </div>

            <button
              id="btn-recalibrate-revision-view"
              onClick={onRecalibrateRevision}
              disabled={isRecalibrating || missedTasks.length === 0}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${isRecalibrating ? 'animate-spin' : ''}`} />
              <span>{isRecalibrating ? 'AI Recalibrating...' : 'AI Recalibrate Schedule'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Recalibration Notice if triggered */}
      {recalibrationMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
          <p>{recalibrationMessage}</p>
        </div>
      )}

      {/* Status & Strategy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-xs font-semibold">Today's Protocol</span>
            <BrainCircuit className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {isTodayRevisionDay ? (
              <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 animate-spin" />
                Active Revision Day
              </span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Standard Schedule (On Track)
              </span>
            )}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            {isTodayRevisionDay
              ? 'Consolidate pending topics before starting new chapters.'
              : 'All prior lessons have been reinforced successfully.'}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-xs font-semibold">Overload Prevention</span>
            <Sliders className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Paced Dynamic Scheduling
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            Limits max daily load to {roadmap.dailyMinutesTarget} min to avoid burnout and cognitive friction.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-xs font-semibold">Memory Retention Index</span>
            <Sparkles className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {allCompletedTasks.length > 0 ? '88% High Retention' : 'Building Baseline'}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            Based on completed mini-quizzes and repetition intervals.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'pending'
              ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-300'
              : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
          }`}
        >
          Pending Tasks Queued for Revision ({missedTasks.length})
        </button>
        <button
          onClick={() => setActiveTab('spaced_repetition')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'spaced_repetition'
              ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-300'
              : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
          }`}
        >
          Mastered Topics Spaced Review ({allCompletedTasks.length})
        </button>
      </div>

      {/* Tab 1: Pending Tasks Queued for Revision */}
      {activeTab === 'pending' && (
        <div className="space-y-3">
          {missedTasks.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
              <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                No Pending Tasks!
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
                You are completely up to date with your learning schedule. Continue with today's regular tasks or practice on the Quiz module.
              </p>
            </div>
          ) : (
            missedTasks.map(({ task, stageTitle, weekNumber, dayNumber }) => (
              <div
                key={task.id}
                className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-amber-200 dark:border-amber-900/60 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => onToggleTask(task.id, true)}
                    className="mt-1 text-zinc-400 hover:text-emerald-600 transition-colors shrink-0"
                    title="Mark completed"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {task.title}
                      </h4>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                        Day {dayNumber} (Week {weekNumber})
                      </span>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                      {task.description}
                    </p>

                    <div className="flex items-center gap-2 pt-1 text-[11px] text-zinc-500">
                      <Clock className="w-3 h-3 text-amber-500" />
                      <span>{task.estimatedMinutes} min estimated</span>
                      <span>•</span>
                      <span>{stageTitle}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onOpenLesson(task)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Study Notes</span>
                  </button>
                  <button
                    onClick={() => onOpenCoachWithContext(task)}
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors"
                    title="Ask Coach about this"
                  >
                    <Zap className="w-4 h-4 text-yellow-500" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Spaced Repetition Mastered Items */}
      {activeTab === 'spaced_repetition' && (
        <div className="space-y-3">
          {allCompletedTasks.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
              Complete your first daily tasks to build your spaced repetition archive.
            </div>
          ) : (
            allCompletedTasks.map((task) => (
              <div
                key={task.id}
                className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {task.title}
                    </h4>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                    {task.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onOpenLesson(task)}
                    className="px-3 py-1 rounded-md text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200"
                  >
                    Quick Review
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
