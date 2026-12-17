import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Award,
  BookOpen,
  ArrowRight,
  RotateCcw,
  HelpCircle,
  BarChart2,
  Calendar,
  AlertTriangle,
  Play,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Zap,
  Layers,
  GraduationCap,
  FileText,
  Target,
  RefreshCw,
  PartyPopper,
  ListTodo,
  CheckSquare,
  Square,
  Hourglass,
  Sunrise,
  ShieldCheck,
  Trophy,
  Trash2,
  Lock,
} from 'lucide-react';
import { Roadmap, UserProfile, Task, DayPlan, SubTask, NavigationTab } from '../types';
import {
  calculateRoadmapProgress,
  detectRevisionNeeds,
  ensureTaskSubTasks,
  getRoadmapUnlockedDays,
  unlockRoadmapDay,
} from '../lib/storage';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface DashboardViewProps {
  roadmap: Roadmap;
  user: UserProfile;
  onToggleTask: (taskId: string, completed: boolean) => void;
  onToggleSubTask?: (taskId: string, subTaskId: string, completed: boolean) => void;
  onOpenLesson: (task: Task) => void;
  onNavigateToTab?: (tab: NavigationTab) => void;
  onNavigate?: (tab: string) => void;
  onOpenCreateModal?: () => void;
  onDeleteRoadmap?: (id: string) => void;
  onOpenCoachWithContext: (task?: Task) => void;
  onRecalibrateRevision: () => void;
  isRecalibrating: boolean;
  onStartFocusTimer: (minutes: number, taskTitle: string) => void;
}

const MOTIVATIONAL_QUOTES = [
  "“Success is the sum of small efforts repeated day in and day out.” — Robert Collier",
  "“Continuous improvement is better than delayed perfection.” — Mark Twain",
  "“You don't have to be great to start, but you have to start to be great.” — Zig Ziglar",
  "“Small daily disciplines compound into massive lifelong mastery.”",
  "“Your brain physically rewires itself when you practice every day. Keep going!”",
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  roadmap,
  user,
  onToggleTask,
  onToggleSubTask,
  onOpenLesson,
  onNavigateToTab,
  onNavigate,
  onOpenCreateModal,
  onDeleteRoadmap,
  onOpenCoachWithContext,
  onRecalibrateRevision,
  isRecalibrating,
  onStartFocusTimer,
}) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const navigate = (tab: NavigationTab) => {
    if (onNavigateToTab) {
      onNavigateToTab(tab);
    } else if (onNavigate) {
      onNavigate(tab);
    }
  };

  const { totalTasks, completedTasks, percentage, currentStage } =
    calculateRoadmapProgress(roadmap);

  const { hasMissedTasks, missedTasks, suggestedRevisionPlan } =
    detectRevisionNeeds(roadmap);

  // Extract all days across stages and weeks for day-by-day navigation
  const allDaysList: { stageTitle: string; weekNumber: number; day: DayPlan; dayIndex: number }[] = [];
  if (roadmap?.stages && Array.isArray(roadmap.stages)) {
    let dayCount = 0;
    roadmap.stages.forEach((stg) => {
      stg.weeks?.forEach((wk) => {
        wk.days?.forEach((dy) => {
          dayCount++;
          allDaysList.push({
            stageTitle: stg.title,
            weekNumber: wk.weekNumber,
            day: dy,
            dayIndex: dayCount,
          });
        });
      });
    });
  }

  // State: persistent list of unlocked day indices for this roadmap
  const [unlockedDays, setUnlockedDays] = useState<number[]>(() =>
    getRoadmapUnlockedDays(roadmap.id)
  );

  useEffect(() => {
    setUnlockedDays(getRoadmapUnlockedDays(roadmap.id));
    const firstInc = allDaysList.findIndex((item) => item.day.tasks.some((t) => !t.completed));
    setSelectedDayIdx(firstInc >= 0 ? firstInc : 0);
  }, [roadmap.id]);

  // Check if a specific day is completely finished
  const isDayIdxCompleted = (idx: number): boolean => {
    const item = allDaysList[idx];
    if (!item || !item.day.tasks || item.day.tasks.length === 0) return false;
    return item.day.tasks.every((t) => t.completed);
  };

  // Check if all preceding days (0 to idx - 1) are completed
  const areAllPrecedingDaysCompleted = (idx: number): boolean => {
    if (idx <= 0) return true;
    for (let i = 0; i < idx; i++) {
      if (!isDayIdxCompleted(i)) return false;
    }
    return true;
  };

  // Check if a day is unlocked
  const isDayIdxUnlocked = (idx: number): boolean => {
    if (idx === 0) return true; // Day 1 is always unlocked
    if (unlockedDays.includes(idx)) return true; // Explicitly unlocked by user

    // If all previous days are complete and timer has elapsed
    if (areAllPrecedingDaysCompleted(idx) && timeUntilNextDay.totalSeconds <= 0) {
      return true;
    }

    return false;
  };

  // Find the first incomplete day
  const firstIncompleteIdx = Math.max(
    0,
    allDaysList.findIndex((item) => item.day.tasks.some((t) => !t.completed))
  );

  // State: selected day index to view ONLY that day's tasks (defaulting to first incomplete day or Day 1)
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(
    firstIncompleteIdx >= 0 ? firstIncompleteIdx : 0
  );

  // Countdown timer to 12:01 AM of the next day
  const [timeUntilNextDay, setTimeUntilNextDay] = useState<{
    hours: string;
    minutes: string;
    seconds: string;
    totalSeconds: number;
  }>({ hours: '00', minutes: '00', seconds: '00', totalSeconds: 0 });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const nextDay = new Date(now);
      // Next day at 12:01 AM (00:01:00)
      nextDay.setDate(now.getDate() + 1);
      nextDay.setHours(0, 1, 0, 0);

      const diffMs = nextDay.getTime() - now.getTime();
      if (diffMs > 0) {
        const totalSec = Math.floor(diffMs / 1000);
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        setTimeUntilNextDay({
          hours: String(h).padStart(2, '0'),
          minutes: String(m).padStart(2, '0'),
          seconds: String(s).padStart(2, '0'),
          totalSeconds: totalSec,
        });
      } else {
        setTimeUntilNextDay({ hours: '00', minutes: '00', seconds: '00', totalSeconds: 0 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const activeDayItem = allDaysList[selectedDayIdx] || allDaysList[0];
  const activeDayPlan = activeDayItem?.day;
  const activeTasks = activeDayPlan?.tasks || [];
  const activeDayTasksWithSubtasks = activeTasks.map((t) => {
    const enriched = ensureTaskSubTasks(t);
    return {
      ...enriched,
      subTasks: enriched.subTasks || [],
    };
  });

  const dayCompletedCount = activeTasks.filter((t) => t?.completed).length;
  const dayTotalCount = activeTasks.length;
  const isDayFullyComplete = dayTotalCount > 0 && dayCompletedCount === dayTotalCount;
  const dayProgressPct = dayTotalCount > 0 ? Math.round((dayCompletedCount / dayTotalCount) * 100) : 0;
  const isCurrentSelectedDayLocked = !isDayIdxUnlocked(selectedDayIdx);
  const precedingDoneForCurrentDay = areAllPrecedingDaysCompleted(selectedDayIdx);

  // Pick a random motivational quote
  const motivationalQuote =
    MOTIVATIONAL_QUOTES[selectedDayIdx % MOTIVATIONAL_QUOTES.length];

  const handleSubTaskToggle = (taskId: string, subTaskId: string, completed: boolean) => {
    if (onToggleSubTask) {
      onToggleSubTask(taskId, subTaskId, completed);
    } else {
      // Fallback: trigger parent task toggle
      onToggleTask(taskId, completed);
    }
  };

  const handleUnlockSpecificDay = (targetIdx: number) => {
    unlockRoadmapDay(roadmap.id, targetIdx);
    setUnlockedDays(getRoadmapUnlockedDays(roadmap.id));
    setSelectedDayIdx(targetIdx);
  };

  const handleNextDayUnlock = () => {
    const nextIdx = selectedDayIdx + 1;
    if (nextIdx < allDaysList.length) {
      handleUnlockSpecificDay(nextIdx);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Hero / Overview Card */}
      <div
        id="dashboard-hero-card"
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 sm:p-8 shadow-xl"
      >
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-20 -mb-20 w-60 h-60 rounded-full bg-indigo-500/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/15 text-xs font-semibold text-sky-200">
              <Sparkles className="w-3.5 h-3.5 text-sky-300" />
              <span>Personalized AI Curriculum</span>
              <span className="opacity-40">•</span>
              <span className="capitalize">{roadmap.targetLevel} Mastery</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {roadmap.topic}
            </h1>
            <p className="text-sm text-indigo-100/80 line-clamp-2 leading-relaxed">
              {roadmap.overview}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium text-indigo-200">
              <div className="flex items-center gap-1.5">
                <Target className="w-4 h-4 text-sky-400" />
                <span>Stage: {currentStage?.title || 'Fundamentals'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-sky-400" />
                <span>{roadmap.dailyMinutesTarget} min daily commitment</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-400" />
                <span>{user.currentStreak} Day Streak 🔥</span>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
            <button
              id="btn-ask-coach-hero"
              onClick={() => onOpenCoachWithContext()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-400 hover:from-sky-300 hover:to-indigo-300 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 transition-all hover:scale-[1.02]"
            >
              <Zap className="w-4 h-4 text-slate-950 fill-slate-950" />
              <span>Ask AI Coach</span>
            </button>
            <button
              id="btn-view-full-roadmap-hero"
              onClick={() => navigate('roadmap')}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition-all backdrop-blur"
            >
              <span>Explore Full Roadmap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {onDeleteRoadmap && (
              <button
                id="btn-delete-active-roadmap-hero"
                type="button"
                onClick={() => setShowDeleteModal(true)}
                title="Delete this roadmap if no longer needed"
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/30 border border-red-400/25 text-red-200 hover:text-white font-semibold text-xs transition-all"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-300" />
                <span>Delete Plan</span>
              </button>
            )}
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-6 pt-5 border-t border-white/10">
          <div className="flex items-center justify-between text-xs font-semibold mb-2 text-indigo-100">
            <span>Overall Roadmap Completion</span>
            <span>{percentage}% ({completedTasks}/{totalTasks} Tasks)</span>
          </div>
          <div className="w-full bg-black/30 h-2.5 rounded-full overflow-hidden p-0.5 border border-white/10">
            <div
              className="bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Current Day Focus */}
        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-xs font-medium">Daily Focus</span>
            <Calendar className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            {activeDayPlan?.dateStr || `Day ${selectedDayIdx + 1}`}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            {isDayFullyComplete ? '✨ Completed for today!' : `${dayCompletedCount}/${dayTotalCount} done`}
          </p>
        </div>

        {/* Metric 2: Active Streak */}
        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-xs font-medium">Daily Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            {user.currentStreak} Days
          </div>
          <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
            Personal best: {user.longestStreak || user.currentStreak} days
          </p>
        </div>

        {/* Metric 3: Time Invested */}
        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-xs font-medium">Time Studied</span>
            <Clock className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            {Math.floor((user?.totalMinutesLearned || 0) / 60)}h {(user?.totalMinutesLearned || 0) % 60}m
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
            Target: {user?.dailyGoalMinutes || 45}m/day
          </p>
        </div>

        {/* Metric 4: Certificate Status */}
        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-xs font-medium">Journey Certificate</span>
            <Award className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            {percentage >= 100 ? (
              <span className="text-emerald-600 dark:text-emerald-400">Unlocked!</span>
            ) : (
              <span>{percentage}% Completed</span>
            )}
          </div>
          <button
            onClick={() => navigate('final')}
            className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 mt-0.5 font-medium"
          >
            <span>View Journey</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* 3. Smart Revision Alert if any missed tasks exist */}
      {hasMissedTasks && (
        <div
          id="banner-smart-revision-alert"
          className="p-4 sm:p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 dark:bg-amber-400/10 text-amber-600 dark:text-amber-400 shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-amber-900 dark:text-amber-200">
                  Smart Revision System: {missedTasks.length} Pending Topic(s)
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-300">
                  Spaced Repetition
                </span>
              </div>
              <p className="text-xs text-amber-800 dark:text-amber-300/90 mt-1 leading-relaxed">
                {suggestedRevisionPlan}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              id="btn-recalibrate-revision-ai"
              onClick={onRecalibrateRevision}
              disabled={isRecalibrating}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRecalibrating ? 'animate-spin' : ''}`} />
              <span>{isRecalibrating ? 'Recalibrating...' : 'Recalibrate'}</span>
            </button>
            <button
              onClick={() => navigate('revision')}
              className="px-3 py-2 rounded-lg bg-white dark:bg-zinc-800 border border-amber-200 dark:border-zinc-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100/50 dark:hover:bg-zinc-700 text-xs font-semibold transition-colors"
            >
              Revision Hub
            </button>
          </div>
        </div>
      )}

      {/* 4. MAIN SINGLE-DAY TASK VIEW & SUB-TASKS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Single Day Focus & Subtasks */}
        <div className="lg:col-span-2 space-y-5">
          {/* Day Selector Navigation Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <div>
                <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Focus Schedule: Day-by-Day View
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Showing single-day study load to maximize focus & avoid overwhelm
                </p>
              </div>
            </div>

            {/* Quick Day Selector Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1">
              {allDaysList.slice(0, 7).map((item, idx) => {
                const isSelected = selectedDayIdx === idx;
                const isDone = isDayIdxCompleted(idx);
                const isUnlocked = isDayIdxUnlocked(idx);
                const isLocked = !isUnlocked;
                return (
                  <button
                    key={idx}
                    id={`btn-day-tab-${idx + 1}`}
                    onClick={() => setSelectedDayIdx(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                        : isDone
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : isLocked
                        ? 'bg-zinc-100/70 dark:bg-zinc-800/50 text-zinc-400 dark:text-zinc-500 border border-zinc-200/50 dark:border-zinc-800/50'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    <span>Day {idx + 1}</span>
                    {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-500 fill-emerald-500" />}
                    {isLocked && <Lock className="w-3 h-3 text-zinc-400 dark:text-zinc-500" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Today's Tasks Container */}
          <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            {/* Header with completion counter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3 gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <span>{activeDayPlan?.dateStr || `Day ${selectedDayIdx + 1}`} Tasks</span>
                    {isCurrentSelectedDayLocked && (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        Locked
                      </span>
                    )}
                  </h3>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    (Week {activeDayItem?.weekNumber || 1})
                  </span>
                  {activeDayPlan?.isRevisionDay && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      Revision Day
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {isCurrentSelectedDayLocked
                    ? 'This day is locked until preceding lessons are finished or midnight countdown completes.'
                    : 'Complete all sub-tasks to finish today\'s goal and prepare for the next day.'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {dayCompletedCount}/{dayTotalCount} Done
                  </span>
                  <div className="w-24 bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full mt-1 overflow-hidden">
                    <div
                      className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${dayProgressPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* --- 5. CELEBRATION & MOTIVATION BANNER WHEN TODAY'S TASKS ARE COMPLETED --- */}
            {isDayFullyComplete && !isCurrentSelectedDayLocked && (
              <div
                id="today-task-complete-celebration"
                className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-indigo-500/10 to-sky-500/10 border-2 border-emerald-500/30 dark:border-emerald-500/20 space-y-4 animate-in fade-in zoom-in-95 duration-300"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
                    <PartyPopper className="w-6 h-6 animate-bounce" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-extrabold text-emerald-900 dark:text-emerald-200">
                        🎉 Awesome job! You completed all of today's tasks!
                      </h4>
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                        Goal Met
                      </span>
                    </div>
                    <p className="text-xs text-zinc-700 dark:text-zinc-300 italic font-medium leading-relaxed">
                      "{motivationalQuote}"
                    </p>
                  </div>
                </div>

                {/* Live Countdown to 12:01 AM for Next Day */}
                <div className="p-4 rounded-xl bg-white/80 dark:bg-zinc-900/80 border border-emerald-200 dark:border-emerald-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                      <Sunrise className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        Next Day (Day {selectedDayIdx + 2}) Unlocks at 12:01 AM
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Rest and consolidate memory. Your next lesson will automatically unlock at midnight.
                      </p>
                    </div>
                  </div>

                  {/* Countdown Display */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1 font-mono text-base font-black px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-800 shadow-xs">
                      <Hourglass className="w-4 h-4 text-amber-400 animate-spin" />
                      <span>{timeUntilNextDay.hours}</span>:
                      <span>{timeUntilNextDay.minutes}</span>:
                      <span className="text-emerald-400">{timeUntilNextDay.seconds}</span>
                    </div>

                    {/* Pace Ahead Button */}
                    {selectedDayIdx < allDaysList.length - 1 && (
                      <button
                        id="btn-unlock-next-day-now"
                        onClick={handleNextDayUnlock}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                        title="Pace ahead and unlock the next day early"
                      >
                        <span>Start Day {selectedDayIdx + 2} Now</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* If Selected Day is Locked -> Show Focused Lock & Countdown View */}
            {isCurrentSelectedDayLocked ? (
              <div
                id="day-locked-state-card"
                className="p-6 sm:p-8 rounded-2xl bg-zinc-50 dark:bg-zinc-850/70 border border-zinc-200 dark:border-zinc-750 text-center space-y-5 animate-in fade-in duration-300"
              >
                <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto shadow-inner">
                  <Lock className="w-7 h-7" />
                </div>

                <div className="space-y-2 max-w-lg mx-auto">
                  <h4 className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
                    Day {selectedDayIdx + 1} is Locked
                  </h4>
                  {precedingDoneForCurrentDay ? (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      You have finished all tasks for Day {selectedDayIdx}! This next session is locked for neuro-consolidation and will automatically unlock at <strong>12:01 AM</strong>.
                    </p>
                  ) : (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      Curriculum lessons are sequential. Please complete all tasks in <strong>Day {firstIncompleteIdx + 1}</strong> first to unlock this day.
                    </p>
                  )}
                </div>

                {/* Countdown or Jump Box */}
                {precedingDoneForCurrentDay ? (
                  <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-amber-200 dark:border-amber-900/60 max-w-md mx-auto space-y-3.5 shadow-xs">
                    <div className="flex items-center justify-center gap-2">
                      <Sunrise className="w-4 h-4 text-amber-500" />
                      <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Memory consolidation rest timer active
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-1.5 font-mono text-xl font-black text-zinc-900 dark:text-white">
                      <Hourglass className="w-5 h-5 text-amber-500 animate-spin mr-1" />
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800">{timeUntilNextDay.hours}h</span>:
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800">{timeUntilNextDay.minutes}m</span>:
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400">{timeUntilNextDay.seconds}s</span>
                    </div>

                    <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-2">
                      <button
                        id="btn-unlock-selected-day-now"
                        onClick={() => handleUnlockSpecificDay(selectedDayIdx)}
                        className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-emerald-200" />
                        <span>Start Day {selectedDayIdx + 1} Now (Unlock Early)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedDayIdx(Math.max(0, selectedDayIdx - 1))}
                        className="w-full sm:w-auto px-3 py-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Back to Day {selectedDayIdx}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-1">
                    <button
                      id="btn-jump-to-active-day"
                      onClick={() => setSelectedDayIdx(firstIncompleteIdx)}
                      className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Go to Active Session (Day {firstIncompleteIdx + 1})</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Task Cards with Detailed Sub-Tasks */
              <div className="space-y-4">
              {activeDayTasksWithSubtasks.length === 0 ? (
                <div className="text-center py-10 text-zinc-500 dark:text-zinc-400 text-xs">
                  <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
                  <p className="font-bold text-sm">No tasks for this day.</p>
                  <p className="mt-1">Select another day from the tabs above or take a revision quiz.</p>
                </div>
              ) : (
                activeDayTasksWithSubtasks.map((task, tIndex) => {
                  const subTasksList = task.subTasks || [];
                  const completedSubCount = subTasksList.filter((st) => st.completed).length;
                  const totalSubCount = subTasksList.length;

                  const difficultyColor =
                    task.difficulty === 'easy'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : task.difficulty === 'medium'
                      ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800'
                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800';

                  return (
                    <div
                      key={task.id}
                      id={`task-card-${task.id}`}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                        task.completed
                          ? 'bg-emerald-50/20 dark:bg-emerald-950/10 border-emerald-200 dark:border-emerald-900/40'
                          : 'bg-zinc-50/70 dark:bg-zinc-850/60 border-zinc-200 dark:border-zinc-750 hover:border-indigo-300 dark:hover:border-indigo-700 shadow-xs'
                      }`}
                    >
                      {/* Main Task Header */}
                      <div className="flex items-start gap-3.5">
                        {/* Master Task Completion Button */}
                        <button
                          id={`btn-toggle-task-${task.id}`}
                          onClick={() => onToggleTask(task.id, !task.completed)}
                          className="mt-0.5 text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shrink-0"
                          title={task.completed ? 'Mark all incomplete' : 'Mark task and all subtasks completed'}
                        >
                          {task.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50 dark:fill-emerald-950" />
                          ) : (
                            <Circle className="w-5 h-5 text-zinc-400 hover:text-indigo-500" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">
                              Task {tIndex + 1}
                            </span>
                            <h4
                              className={`text-sm font-bold ${
                                task.completed
                                  ? 'line-through text-zinc-400 dark:text-zinc-500'
                                  : 'text-zinc-900 dark:text-zinc-100'
                              }`}
                            >
                              {task.title}
                            </h4>
                            <span
                              className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${difficultyColor}`}
                            >
                              {task.difficulty}
                            </span>
                            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 ml-auto">
                              <Clock className="w-3.5 h-3.5 text-zinc-400" />
                              {task.estimatedMinutes} min total
                            </span>
                          </div>

                          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                            {task.description}
                          </p>

                          {/* --- SUB-TASKS BREAKDOWN --- */}
                          <div className="mt-3.5 pt-3 border-t border-zinc-200/80 dark:border-zinc-800 space-y-2.5">
                            <div className="flex items-center justify-between text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                              <span className="flex items-center gap-1.5">
                                <ListTodo className="w-3.5 h-3.5 text-indigo-500" />
                                Sub-Tasks Checklist ({completedSubCount}/{totalSubCount} done)
                              </span>
                              <span className="text-zinc-400 font-normal">
                                {completedSubCount === totalSubCount ? 'All sub-tasks complete ✨' : 'Check off each step'}
                              </span>
                            </div>

                            <div className="space-y-1.5">
                              {subTasksList.map((st, sIndex) => (
                                <div
                                  key={st.id}
                                  id={`subtask-item-${st.id}`}
                                  onClick={() => handleSubTaskToggle(task.id, st.id, !st.completed)}
                                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-xs ${
                                    st.completed
                                      ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200/60 dark:border-emerald-900/40 text-zinc-400 dark:text-zinc-500'
                                      : 'bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-700 text-zinc-800 dark:text-zinc-200'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleSubTaskToggle(task.id, st.id, !st.completed);
                                      }}
                                      className="shrink-0 focus:outline-none"
                                    >
                                      {st.completed ? (
                                        <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                      ) : (
                                        <Square className="w-4 h-4 text-zinc-400 hover:text-indigo-600" />
                                      )}
                                    </button>
                                    <span
                                      className={`font-medium truncate ${
                                        st.completed ? 'line-through opacity-75' : ''
                                      }`}
                                    >
                                      {st.title}
                                    </span>
                                  </div>

                                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 shrink-0 font-medium px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800">
                                    ~{st.estimatedMinutes || 15}m
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Action Toolbar */}
                          <div className="flex flex-wrap items-center gap-2 mt-3.5 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                            <button
                              id={`btn-open-lesson-${task.id}`}
                              onClick={() => onOpenLesson(task)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 transition-colors"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Study Guide & Notes</span>
                            </button>

                            <button
                              id={`btn-timer-for-task-${task.id}`}
                              onClick={() => onStartFocusTimer(task.estimatedMinutes, task.title)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                            >
                              <Play className="w-3 h-3 text-emerald-500 fill-emerald-500" />
                              <span>Focus Timer ({task.estimatedMinutes}m)</span>
                            </button>

                            <button
                              onClick={() => onOpenCoachWithContext(task)}
                              className="flex items-center gap-1 text-xs text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 ml-auto font-medium transition-colors"
                            >
                              <Zap className="w-3 h-3 text-yellow-500" />
                              <span>Ask Coach</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): Weekly Quiz, Smart Tips & AI Coach Insights */}
        <div className="space-y-5">
          {/* Weekly Quiz Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/30 dark:to-indigo-950/30 border border-purple-200 dark:border-purple-800/60 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-wider uppercase text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/60 border border-purple-200 dark:border-purple-800">
                End-of-Week Mastery
              </span>
              <HelpCircle className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Week {activeDayItem?.weekNumber || 1} Assessment Quiz
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                Test your conceptual understanding and unlock your verified stage badge.
              </p>
            </div>

            <button
              id="btn-take-weekly-quiz"
              onClick={() => navigate('quiz')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-600/20 transition-colors"
            >
              <span>Take Weekly Quiz</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* AI Coach Assistant Teaser */}
          <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  AI Learning Assistant
                </h4>
                <p className="text-[10px] text-zinc-500">Need help understanding a step?</p>
              </div>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Ask your coach to explain topics in simple terms, generate extra practice exercises, or create mnemonic tricks.
            </p>

            <button
              onClick={() => onOpenCoachWithContext()}
              className="w-full py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-semibold text-xs transition-colors"
            >
              Open Interactive Coach Chat
            </button>
          </div>
        </div>
      </div>

      {/* Delete Roadmap Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        roadmap={roadmap}
        onClose={() => setShowDeleteModal(false)}
        onConfirmDelete={(id) => {
          if (onDeleteRoadmap) {
            onDeleteRoadmap(id);
          }
          setShowDeleteModal(false);
        }}
      />
    </div>
  );
};
