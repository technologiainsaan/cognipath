import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  BookOpen,
  Clock,
  Calendar,
  Layers,
  ArrowRight,
  Lightbulb,
  CheckCircle2,
  Flame,
  Compass,
  Cpu,
  Target,
  Wand2,
  Trash2,
} from 'lucide-react';
import { Roadmap, UserProfile } from '../types';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface PromptLearningHeroProps {
  user: UserProfile;
  activeRoadmap: Roadmap | null;
  allRoadmaps: Roadmap[];
  onRoadmapCreated: (roadmap: Roadmap) => void;
  onContinueToDashboard: () => void;
  onSelectExistingRoadmap: (roadmapId: string) => void;
  onDeleteRoadmap?: (roadmapId: string) => void;
}

export const PromptLearningHero: React.FC<PromptLearningHeroProps> = ({
  user,
  activeRoadmap,
  allRoadmaps,
  onRoadmapCreated,
  onContinueToDashboard,
  onSelectExistingRoadmap,
  onDeleteRoadmap,
}) => {
  const [topicInput, setTopicInput] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [dailyMinutes, setDailyMinutes] = useState<number>(user.dailyGoalMinutes || 45);
  const [totalWeeks, setTotalWeeks] = useState<number>(6);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [roadmapToDelete, setRoadmapToDelete] = useState<Roadmap | null>(null);

  const popularTopics = [
    { label: '🚀 Python for AI & Data Science', prompt: 'Python for AI, Data Science & Machine Learning' },
    { label: '⚛️ Full-Stack React & Node.js', prompt: 'Full-Stack Web Development with React, TypeScript & Node.js' },
    { label: '🧠 Machine Learning & Deep Learning', prompt: 'Applied Machine Learning and Deep Learning with PyTorch' },
    { label: '🏗️ System Design & Distributed Systems', prompt: 'System Design and High-Scale Distributed Architecture' },
    { label: '🎨 UI/UX Design & Figma Systems', prompt: 'Modern UI/UX Design Systems and Product Interaction' },
    { label: '💡 DSA & Coding Interviews', prompt: 'Data Structures, Algorithms and Coding Interview Mastery' },
    { label: '🎸 Acoustic & Electric Guitar', prompt: 'Guitar fundamentals, music theory and chord progression' },
    { label: '🎙️ Public Speaking & Rhetoric', prompt: 'Public speaking, executive presentations and rhetoric' },
  ];

  const generationSteps = [
    'Analyzing topic and skill taxonomy...',
    'Structuring multi-tier stages (Foundations to Mastery)...',
    'Decomposing into daily 1-day lessons and micro sub-tasks...',
    'Embedding interactive exercises, checkpoints & cheat-sheets...',
  ];

  const handleGenerate = async (explicitTopic?: string) => {
    const targetTopic = (explicitTopic || topicInput).trim();
    if (!targetTopic) {
      setError('Please tell us what you want to learn in the box above.');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGenerationStep(0);

    const stepInterval = setInterval(() => {
      setGenerationStep((prev) => (prev < generationSteps.length - 1 ? prev + 1 : prev));
    }, 1100);

    try {
      const response = await fetch('/api/roadmap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: targetTopic,
          experienceLevel,
          dailyMinutesTarget: dailyMinutes,
          totalWeeks,
        }),
      });

      const data = await response.json();
      clearInterval(stepInterval);

      if (data.roadmap) {
        onRoadmapCreated(data.roadmap);
      } else {
        throw new Error(data.error || 'Failed to generate curriculum');
      }
    } catch (err: any) {
      clearInterval(stepInterval);
      console.error('Roadmap generation error:', err);
      setError(err.message || 'Error communicating with AI service. Please try again.');
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-4 sm:py-8 space-y-8 animate-fadeIn">
      {/* Welcome & Context Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-sky-900 text-white shadow-xl">
        <div className="flex items-center gap-3.5">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-12 h-12 rounded-2xl object-cover border-2 border-white/40 shadow-md"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black">
                Welcome, {user.name}!
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[11px] font-bold">
                @{user.id}
              </span>
            </div>
            <p className="text-xs text-indigo-200 mt-0.5">
              Ready to learn something new today? Your AI Coach is on standby.
            </p>
          </div>
        </div>

        {/* Existing Roadmap Quick Resume if available */}
        {activeRoadmap && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              id="btn-resume-current-roadmap"
              onClick={onContinueToDashboard}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white text-indigo-900 font-bold text-xs hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 shadow-md group"
            >
              <span>Resume "{activeRoadmap.topic}"</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}
      </div>

      {/* THE BIG BOX: "I have to learn this thing" */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-indigo-500/40 dark:border-indigo-500/30 p-6 sm:p-10 shadow-2xl space-y-6 text-left relative overflow-hidden">
        {/* Subtle background glow accent */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Title Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>AI Curriculum Architect</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
            What do you want to learn?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Type any skill, goal, language, or subject below. CogniPath will create an end-to-end, day-by-day learning journey with daily micro-tasks, lessons, and AI coaching.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 font-medium">
            {error}
          </div>
        )}

        {/* THE BIG INPUT BOX */}
        <div className="space-y-4">
          <div className="relative">
            <textarea
              id="big-prompt-learning-box"
              rows={3}
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="e.g. I have to learn Python for Machine Learning and Data Science in 30 days, from beginner to building real models..."
              disabled={isGenerating}
              className="w-full p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/90 border-2 border-zinc-200 dark:border-zinc-700 text-base sm:text-lg font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 transition-all shadow-inner resize-none"
            />

            <div className="absolute bottom-3.5 right-3.5 flex items-center gap-2">
              <span className="text-[11px] font-semibold text-zinc-400">
                Natural language prompt
              </span>
            </div>
          </div>

          {/* Quick Trending Inspiration Chips */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>Or click a trending learning path:</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {popularTopics.map((pt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => {
                    setTopicInput(pt.prompt);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                    topicInput === pt.prompt
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Customization Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          {/* Starting Level */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-500" />
              <span>Starting Level</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setExperienceLevel(lvl)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold capitalize transition-all border ${
                    experienceLevel === lvl
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-400'
                      : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Commitment */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              <span>Daily Study Time</span>
            </label>
            <div className="grid grid-cols-4 gap-1">
              {[30, 45, 60, 90].map((min) => (
                <button
                  key={min}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setDailyMinutes(min)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                    dailyMinutes === min
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-400'
                      : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100'
                  }`}
                >
                  {min}m
                </button>
              ))}
            </div>
          </div>

          {/* Total Duration */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-500" />
              <span>Target Duration</span>
            </label>
            <div className="grid grid-cols-4 gap-1">
              {[2, 4, 6, 8].map((w) => (
                <button
                  key={w}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setTotalWeeks(w)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                    totalWeeks === w
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-400'
                      : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100'
                  }`}
                >
                  {w} Wks
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Loading State / Step Indicator */}
        {isGenerating && (
          <div className="p-4 rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center animate-spin">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-black text-indigo-950 dark:text-indigo-100">
                  Building Your AI Learning Pathway
                </p>
                <p className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300 animate-pulse">
                  {generationSteps[generationStep]}
                </p>
              </div>
            </div>

            <div className="w-full bg-indigo-200 dark:bg-indigo-900 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-700"
                style={{ width: `${((generationStep + 1) / generationSteps.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Big Action Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <button
            id="btn-generate-big-box-roadmap"
            type="button"
            disabled={isGenerating}
            onClick={() => handleGenerate()}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-sky-600 hover:from-indigo-700 hover:to-sky-700 text-white font-black text-sm sm:text-base transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2.5 disabled:opacity-50 group hover:scale-[1.01]"
          >
            <Wand2 className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span>
              {isGenerating ? 'Designing Custom AI Curriculum...' : '✨ Generate My Step-by-Step AI Roadmap'}
            </span>
          </button>
        </div>

        {/* Existing Roadmaps List if user has multiple */}
        {allRoadmaps.length > 0 && (
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                Your Saved Roadmaps ({allRoadmaps.length}):
              </span>
              <button
                onClick={onContinueToDashboard}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                Go directly to Dashboard <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {allRoadmaps.map((rm) => (
                <div
                  key={rm.id}
                  className={`group relative p-3 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                    rm.id === activeRoadmap?.id
                      ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-800/40 hover:border-zinc-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectExistingRoadmap(rm.id)}
                    className="flex-1 text-left min-w-0"
                  >
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                      {rm.topic}
                    </p>
                    <p className="text-[10px] text-zinc-400 mt-0.5">
                      {rm.stages.length} Stages • {rm.dailyMinutesTarget}m daily
                    </p>
                  </button>

                  <button
                    type="button"
                    title={`Delete "${rm.topic}"`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setRoadmapToDelete(rm);
                    }}
                    className="p-1 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 dark:hover:text-red-400 transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Delete Roadmap Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={roadmapToDelete !== null}
        roadmap={roadmapToDelete}
        onClose={() => setRoadmapToDelete(null)}
        onConfirmDelete={(id) => {
          if (onDeleteRoadmap) {
            onDeleteRoadmap(id);
          }
          setRoadmapToDelete(null);
        }}
      />
    </div>
  );
};
