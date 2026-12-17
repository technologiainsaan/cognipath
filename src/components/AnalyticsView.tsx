import React, { useState } from 'react';
import {
  BarChart3,
  Flame,
  Clock,
  Award,
  CheckCircle2,
  Calendar as CalendarIcon,
  TrendingUp,
  Download,
  Printer,
  Sparkles,
  Zap,
  Target,
  Layers,
  FileText,
  LineChart as LineChartIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  AreaChart,
  ReferenceLine,
} from 'recharts';
import { DailyStudyLog, QuizSubmission, Roadmap, UserProfile } from '../types';
import { calculateRoadmapProgress } from '../lib/storage';

interface AnalyticsViewProps {
  roadmap: Roadmap;
  user: UserProfile;
  studyLogs: DailyStudyLog[];
  quizSubmissions: QuizSubmission[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  roadmap,
  user,
  studyLogs,
  quizSubmissions,
}) => {
  const [timeRange, setTimeRange] = useState<'7d' | '14d' | '30d'>('14d');
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const [showExportModal, setShowExportModal] = useState<boolean>(false);

  const { totalTasks, completedTasks, percentage } = calculateRoadmapProgress(roadmap);

  // Filter logs for selected time range
  const daysCount = timeRange === '7d' ? 7 : timeRange === '14d' ? 14 : 30;
  const filteredLogs = studyLogs.slice(-daysCount);

  // Prepare chart data format
  const chartData = filteredLogs.map((log) => ({
    date: log.date,
    dayLabel: log.date.split('-').slice(1).join('/'),
    minutesSpent: log.minutesSpent,
    tasksCompleted: log.tasksCompleted,
    dailyGoal: user.dailyGoalMinutes,
  }));

  const maxMinutes = Math.max(...filteredLogs.map((l) => l.minutesSpent), 60);

  // Calculate stats
  const totalLoggedMinutes = studyLogs.reduce((acc, l) => acc + l.minutesSpent, 0);
  const totalTasksCompleted = studyLogs.reduce((acc, l) => acc + l.tasksCompleted, 0);
  const totalQuizzes = quizSubmissions.length;
  const averageQuizScore =
    totalQuizzes > 0
      ? Math.round(
          quizSubmissions.reduce((acc, q) => acc + q.percentage, 0) / totalQuizzes
        )
      : 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <BarChart3 className="w-4 h-4" />
            <span>Learning Intelligence & Analytics</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            Study Analytics & Mastery Metrics
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Continuous performance tracking across study consistency, daily velocity, and diagnostic quiz trends.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowExportModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export Progress Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-medium">Total Study Time</span>
            <Clock className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
            {Math.floor(totalLoggedMinutes / 60)}h {totalLoggedMinutes % 60}m
          </div>
          <span className="text-[11px] text-emerald-600 font-medium">
            +{(totalLoggedMinutes / (daysCount || 1)).toFixed(0)}m / day average
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-medium">Task Velocity</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
            {completedTasks} / {totalTasks}
          </div>
          <span className="text-[11px] text-zinc-500">
            {percentage}% overall course completion
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-medium">Quiz GPA</span>
            <Award className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
            {averageQuizScore > 0 ? `${averageQuizScore}%` : 'N/A'}
          </div>
          <span className="text-[11px] text-purple-600 font-medium">
            {totalQuizzes} Assessment(s) Taken
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-medium">Current Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
            {user.currentStreak} Days
          </div>
          <span className="text-[11px] text-amber-600 font-medium">
            Longest: {user.longestStreak} days
          </span>
        </div>
      </div>

      {/* Chart 1: Daily Study Minutes Activity Chart (Line Graph & Bar Toggle) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              <span>Daily Study Activity & Learning Volume</span>
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Tracks minutes invested and task velocity across your learning journey.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Switcher: Line vs Bar */}
            <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl text-xs">
              <button
                id="btn-chart-line"
                onClick={() => setChartType('line')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  chartType === 'line'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
                title="View as Line Graph"
              >
                <LineChartIcon className="w-3.5 h-3.5" />
                <span>Line</span>
              </button>
              <button
                id="btn-chart-bar"
                onClick={() => setChartType('bar')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  chartType === 'bar'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
                title="View as Bar Chart"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Bar</span>
              </button>
            </div>

            {/* Time Range Filter */}
            <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl text-xs">
              {(['7d', '14d', '30d'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                    timeRange === r
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {r.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Chart Display: Recharts Line / Area Graph */}
        {chartType === 'line' ? (
          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" opacity={0.5} />
                <XAxis
                  dataKey="dayLabel"
                  tick={{ fontSize: 11, fill: '#a1a1aa' }}
                  tickLine={false}
                  axisLine={{ stroke: '#e4e4e7' }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#a1a1aa' }}
                  tickLine={false}
                  axisLine={false}
                  unit="m"
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 rounded-xl bg-zinc-900 text-white text-xs shadow-xl border border-zinc-800 space-y-1">
                          <p className="font-bold text-zinc-300">{data.date}</p>
                          <div className="flex items-center gap-2 text-indigo-300">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Study Time: <strong>{data.minutesSpent} mins</strong></span>
                          </div>
                          <div className="flex items-center gap-2 text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Tasks Done: <strong>{data.tasksCompleted}</strong></span>
                          </div>
                          <div className="text-[10px] text-zinc-400 pt-0.5">
                            Daily Target: {data.dailyGoal} mins
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <ReferenceLine
                  y={user.dailyGoalMinutes}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  label={{
                    value: `Goal (${user.dailyGoalMinutes}m)`,
                    fill: '#10b981',
                    fontSize: 10,
                    position: 'insideTopRight',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="minutesSpent"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorMinutes)"
                  dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 6, fill: '#4f46e5', stroke: '#ffffff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          /* Custom Bar Chart Mode */
          <div className="h-60 w-full flex items-end gap-2 pt-6 pb-2 px-2 border-b border-zinc-100 dark:border-zinc-800">
            {filteredLogs.map((log) => {
              const heightPercent = Math.max(10, Math.round((log.minutesSpent / maxMinutes) * 100));
              const dayLabel = log.date.split('-').slice(1).join('/');
              const isActive = log.minutesSpent >= user.dailyGoalMinutes;

              return (
                <div
                  key={log.date}
                  className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end"
                >
                  {/* Tooltip on hover */}
                  <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center bg-zinc-900 text-white text-[10px] p-2 rounded-lg z-20 shadow-lg pointer-events-none whitespace-nowrap">
                    <span className="font-bold">{log.date}</span>
                    <span>{log.minutesSpent} min studied</span>
                    <span>{log.tasksCompleted} task(s) done</span>
                    <div className="w-2 h-2 bg-zinc-900 rotate-45 -mb-1 mt-1" />
                  </div>

                  {/* Bar */}
                  <div
                    className={`w-full rounded-t-lg transition-all duration-300 group-hover:opacity-90 ${
                      isActive
                        ? 'bg-gradient-to-t from-indigo-600 to-sky-400'
                        : log.minutesSpent > 0
                        ? 'bg-indigo-300 dark:bg-indigo-700'
                        : 'bg-zinc-200 dark:bg-zinc-800'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />

                  {/* Day Label */}
                  <span className="text-[10px] font-medium text-zinc-400 truncate max-w-full">
                    {dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-zinc-500 pt-1 gap-2 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
              Actual Study Time (Minutes)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-emerald-500 border border-dashed border-emerald-500" />
              Target Goal ({user.dailyGoalMinutes} min/day)
            </span>
          </div>
          <span className="text-[11px] text-zinc-400">
            Average: {(totalLoggedMinutes / (daysCount || 1)).toFixed(0)} min/day
          </span>
        </div>
      </div>

      {/* Two-Column Grid: Study Consistency Heatmap & Quiz Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Heatmap Grid */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-indigo-500" />
              <span>Consistency & Streak Heatmap</span>
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Activity across the last 30 calendar days.
            </p>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
            {studyLogs.slice(-30).map((log) => {
              const intensity =
                log.minutesSpent >= 60
                  ? 'bg-indigo-600 text-white'
                  : log.minutesSpent >= 30
                  ? 'bg-indigo-400 text-white'
                  : log.minutesSpent > 0
                  ? 'bg-indigo-200 dark:bg-indigo-900/80 text-indigo-900 dark:text-indigo-200'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400';

              return (
                <div
                  key={log.date}
                  title={`${log.date}: ${log.minutesSpent}m`}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center p-1 text-[10px] font-bold ${intensity} transition-transform hover:scale-105`}
                >
                  <span>{log.date.split('-')[2]}</span>
                  {log.minutesSpent > 0 && (
                    <span className="text-[8px] opacity-80">{log.minutesSpent}m</span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <span>Less Active</span>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-zinc-100 dark:bg-zinc-800" />
              <div className="w-3 h-3 rounded bg-indigo-200 dark:bg-indigo-900" />
              <div className="w-3 h-3 rounded bg-indigo-400" />
              <div className="w-3 h-3 rounded bg-indigo-600" />
            </div>
            <span>Deep Focus</span>
          </div>
        </div>

        {/* Quiz Performance History */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-500" />
              <span>Weekly Quiz Performance Trend</span>
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Historical scores across weekly examinations.
            </p>
          </div>

          {quizSubmissions.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-500">
              No quiz submissions recorded yet. Take your first weekly quiz!
            </div>
          ) : (
            <div className="space-y-3">
              {quizSubmissions.slice(0, 5).map((sub) => (
                <div
                  key={sub.id}
                  className="p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      Week {sub.weekNumber} Mastery Exam
                    </span>
                    <p className="text-[11px] text-zinc-500">
                      {new Date(sub.completedAt).toLocaleDateString()} • {sub.score}/
                      {sub.totalQuestions} Questions Correct
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm font-black ${
                        sub.passed
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {sub.percentage}%
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        sub.passed
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {sub.passed ? 'PASSED' : 'RETRY'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Export Report Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-2xl w-full p-6 space-y-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2 text-indigo-600">
                <FileText className="w-5 h-5" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  Official Student Progress Report
                </h3>
              </div>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-xs font-semibold text-zinc-400 hover:text-zinc-700"
              >
                Close
              </button>
            </div>

            {/* Report Content Preview */}
            <div
              id="printable-progress-report"
              className="p-6 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-4 text-xs"
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {user.name}
                  </h4>
                  <p className="text-zinc-500">{user.email}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-indigo-600">CogniPath AI Learning</span>
                  <p className="text-zinc-500">{new Date().toLocaleDateString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-zinc-400 block">Course</span>
                  <strong className="text-zinc-900 dark:text-zinc-100 text-xs">
                    {roadmap.topic}
                  </strong>
                </div>
                <div className="p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-zinc-400 block">Completion</span>
                  <strong className="text-emerald-600 text-xs">
                    {percentage}% ({completedTasks}/{totalTasks} Tasks)
                  </strong>
                </div>
                <div className="p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-zinc-400 block">Total Hours Invested</span>
                  <strong className="text-zinc-900 dark:text-zinc-100 text-xs">
                    {(totalLoggedMinutes / 60).toFixed(1)} Hours
                  </strong>
                </div>
                <div className="p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-zinc-400 block">Diagnostic Average</span>
                  <strong className="text-purple-600 text-xs">
                    {averageQuizScore}% GPA
                  </strong>
                </div>
              </div>

              <div>
                <span className="font-bold text-zinc-900 dark:text-zinc-100 block mb-1">
                  Stages Verified:
                </span>
                <ul className="list-disc list-inside text-zinc-600 dark:text-zinc-400 space-y-0.5">
                  {roadmap.stages.map((s) => (
                    <li key={s.id}>
                      {s.title} — <em>{s.milestone}</em>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl"
              >
                Done
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
