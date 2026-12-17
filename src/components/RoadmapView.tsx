import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Layers,
  Award,
  Play,
  Zap,
  FileText,
  Video,
  Book,
  Globe,
  RotateCcw,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { Roadmap, Stage, WeekPlan, DayPlan, Task } from '../types';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface RoadmapViewProps {
  roadmap: Roadmap;
  onToggleTask: (taskId: string, completed: boolean) => void;
  onOpenLesson: (task: Task) => void;
  onOpenCoachWithContext: (task: Task) => void;
  onStartFocusTimer: (minutes: number, taskTitle: string) => void;
  onOpenCreateModal: () => void;
  onDeleteRoadmap?: (id: string) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  roadmap,
  onToggleTask,
  onOpenLesson,
  onOpenCoachWithContext,
  onStartFocusTimer,
  onOpenCreateModal,
  onDeleteRoadmap,
}) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedStageId, setSelectedStageId] = useState<string>(
    roadmap.stages[0]?.id || ''
  );
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
  });

  const toggleWeek = (weekNum: number) => {
    setExpandedWeeks((prev) => ({
      ...prev,
      [weekNum]: !prev[weekNum],
    }));
  };

  const currentStage =
    roadmap.stages.find((s) => s.id === selectedStageId) || roadmap.stages[0];

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-3.5 h-3.5 text-rose-500" />;
      case 'book':
        return <Book className="w-3.5 h-3.5 text-amber-500" />;
      case 'article':
        return <FileText className="w-3.5 h-3.5 text-sky-500" />;
      case 'interactive':
        return <Zap className="w-3.5 h-3.5 text-purple-500" />;
      default:
        return <Globe className="w-3.5 h-3.5 text-emerald-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-4 h-4" />
            <span>Complete Learning Pathway</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            {roadmap.topic}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-3xl">
            Structured into 3 progressive tiers: Beginner Foundations, Intermediate Applied Systems, and Advanced Capstone Mastery.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onDeleteRoadmap && (
            <button
              id="btn-delete-roadmap-view"
              type="button"
              onClick={() => setShowDeleteModal(true)}
              title="Delete this roadmap"
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/60 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/60 text-xs font-semibold transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Plan</span>
            </button>
          )}

          <button
            onClick={onOpenCreateModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-sm shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New AI Roadmap</span>
          </button>
        </div>
      </div>

      {/* Stage Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {roadmap.stages.map((stage, idx) => {
          const isSelected = stage.id === (currentStage?.id || selectedStageId);
          const stageTasks = stage.weeks.flatMap((w) => w.days.flatMap((d) => d.tasks));
          const completedCount = stageTasks.filter((t) => t.completed).length;
          const progressPercent =
            stageTasks.length > 0 ? Math.round((completedCount / stageTasks.length) * 100) : 0;

          const levelBadgeColor =
            stage.level === 'beginner'
              ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-800'
              : stage.level === 'intermediate'
              ? 'text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-950/80 border-sky-300 dark:border-sky-800'
              : 'text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-950/80 border-purple-300 dark:border-purple-800';

          return (
            <button
              key={stage.id}
              onClick={() => setSelectedStageId(stage.id)}
              className={`p-4 rounded-xl text-left border transition-all ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 shadow-sm ring-1 ring-indigo-500/30'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${levelBadgeColor}`}>
                  Stage {idx + 1}: {stage.level}
                </span>
                <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  {progressPercent}%
                </span>
              </div>

              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-2 line-clamp-1">
                {stage.title}
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                {stage.description}
              </p>

              {/* Progress bar */}
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Stage Details & Weeks Accordion */}
      {currentStage && (
        <div className="space-y-4">
          {/* Stage Milestone Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 via-sky-500/10 to-transparent border border-indigo-200 dark:border-indigo-800/60 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Stage Milestone
                </span>
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {currentStage.milestone}
                </p>
              </div>
            </div>

            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 shrink-0">
              ~{currentStage.estimatedHours} Total Study Hours
            </span>
          </div>

          {/* Weeks List */}
          <div className="space-y-4">
            {currentStage.weeks.map((week) => {
              const isExpanded = expandedWeeks[week.weekNumber] ?? true;
              const allWeekTasks = week.days.flatMap((d) => d.tasks);
              const weekDoneCount = allWeekTasks.filter((t) => t.completed).length;

              return (
                <div
                  key={week.weekNumber}
                  className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs"
                >
                  {/* Week Header Accordion Trigger */}
                  <button
                    onClick={() => toggleWeek(week.weekNumber)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-zinc-50 dark:hover:bg-zinc-850/50 transition-colors border-b border-zinc-100 dark:border-zinc-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-xs">
                        W{week.weekNumber}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            Week {week.weekNumber}: {week.title}
                          </h3>
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {week.focus}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                        {weekDoneCount}/{allWeekTasks.length} Done
                      </span>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-zinc-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-zinc-400" />
                      )}
                    </div>
                  </button>

                  {/* Week Days List */}
                  {isExpanded && (
                    <div className="p-4 sm:p-5 space-y-5 bg-zinc-50/50 dark:bg-zinc-950/20">
                      {week.days.map((day) => (
                        <div
                          key={day.dayNumber}
                          className={`p-4 rounded-xl border ${
                            day.isRevisionDay
                              ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/60'
                              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          <div className="flex items-center justify-between pb-2 mb-3 border-b border-zinc-100 dark:border-zinc-800">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                                {day.dateStr}
                              </span>
                              {day.isRevisionDay && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
                                  Smart Revision Day
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-zinc-400">
                              {day.tasks.length} task(s)
                            </span>
                          </div>

                          {/* Day Tasks */}
                          <div className="space-y-3">
                            {day.tasks.map((task) => (
                              <div
                                key={task.id}
                                className={`p-3 rounded-lg border transition-all ${
                                  task.completed
                                    ? 'bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800/80 opacity-75'
                                    : 'bg-white dark:bg-zinc-850/50 border-zinc-200 dark:border-zinc-700/80 hover:border-indigo-400 dark:hover:border-indigo-600'
                                }`}
                              >
                                <div className="flex items-start gap-3">
                                  <button
                                    onClick={() => onToggleTask(task.id, !task.completed)}
                                    className="mt-0.5 text-zinc-400 hover:text-indigo-600 transition-colors shrink-0"
                                  >
                                    {task.completed ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                    ) : (
                                      <Circle className="w-4 h-4 text-zinc-400" />
                                    )}
                                  </button>

                                  <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span
                                        className={`text-xs font-bold ${
                                          task.completed
                                            ? 'line-through text-zinc-400'
                                            : 'text-zinc-900 dark:text-zinc-100'
                                        }`}
                                      >
                                        {task.title}
                                      </span>
                                      <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                                        {task.difficulty}
                                      </span>
                                      <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {task.estimatedMinutes}m
                                      </span>
                                    </div>

                                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                                      {task.description}
                                    </p>

                                    {/* Resources list */}
                                    {task.resources && task.resources.length > 0 && (
                                      <div className="flex flex-wrap items-center gap-2 mt-2">
                                        {task.resources.map((res, rIdx) => (
                                          <a
                                            key={rIdx}
                                            href={res.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[10px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/50"
                                          >
                                            {getResourceIcon(res.type)}
                                            <span className="truncate max-w-[160px]">
                                              {res.title}
                                            </span>
                                            <ExternalLink className="w-2.5 h-2.5" />
                                          </a>
                                        ))}
                                      </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
                                      <button
                                        onClick={() => onOpenLesson(task)}
                                        className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                                      >
                                        <BookOpen className="w-3 h-3" />
                                        <span>Deep Dive Study Guide</span>
                                      </button>
                                      <button
                                        onClick={() =>
                                          onStartFocusTimer(task.estimatedMinutes, task.title)
                                        }
                                        className="text-[11px] font-medium text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 flex items-center gap-1 ml-3"
                                      >
                                        <Play className="w-3 h-3 text-emerald-500 fill-emerald-500" />
                                        <span>Focus Timer</span>
                                      </button>
                                      <button
                                        onClick={() => onOpenCoachWithContext(task)}
                                        className="text-[11px] font-medium text-zinc-500 hover:text-indigo-600 ml-auto flex items-center gap-1"
                                      >
                                        <Zap className="w-3 h-3 text-yellow-500" />
                                        <span>Ask Coach</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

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
