import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Zap,
  BookOpen,
  Clock,
  Calendar,
  Layers,
  ArrowRight,
  Lightbulb,
} from 'lucide-react';
import { Roadmap } from '../types';

interface CreateRoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRoadmapCreated: (roadmap: Roadmap) => void;
}

export const CreateRoadmapModal: React.FC<CreateRoadmapModalProps> = ({
  isOpen,
  onClose,
  onRoadmapCreated,
}) => {
  const [topic, setTopic] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [dailyMinutes, setDailyMinutes] = useState<number>(45);
  const [totalWeeks, setTotalWeeks] = useState<number>(6);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const popularTopics = [
    'Python for AI & Data Science',
    'Graphic Design & Branding',
    'Full-Stack Web Development',
    'Acoustic & Electric Guitar',
    'Public Speaking & Rhetoric',
    'Machine Learning Engineering',
  ];

  const handleGenerate = async (topicToUse?: string) => {
    const selectedTopic = (topicToUse || topic).trim();
    if (!selectedTopic) {
      setError('Please enter a skill or topic you want to learn.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/roadmap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedTopic,
          experienceLevel,
          dailyMinutesTarget: dailyMinutes,
          totalWeeks,
        }),
      });

      const data = await response.json();
      if (data.roadmap) {
        onRoadmapCreated(data.roadmap);
        onClose();
      } else {
        throw new Error(data.error || 'Failed to generate roadmap');
      }
    } catch (err: any) {
      console.error('Roadmap generation error:', err);
      setError(err.message || 'Error communicating with AI service.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-zinc-900 dark:text-zinc-100">
                Design New Learning Roadmap
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                AI creates a personalized curriculum with Beginner, Intermediate & Advanced tiers.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Input Form */}
        <div className="space-y-4">
          {/* Topic Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
              What skill or subject do you want to learn?
            </label>
            <input
              type="text"
              id="input-learning-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Python, Graphic Design, Public Speaking, Guitar, React..."
              className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Popular Inspiration Chips */}
          <div className="space-y-1.5">
            <span className="text-[11px] text-zinc-400 font-semibold flex items-center gap-1">
              <Lightbulb className="w-3 h-3 text-amber-500" />
              <span>Or pick a trending curriculum:</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {popularTopics.map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => {
                    setTopic(pt);
                  }}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950 transition-colors"
                >
                  {pt}
                </button>
              ))}
            </div>
          </div>

          {/* Starting Level */}
          <div className="space-y-1.5 pt-2">
            <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
              Current Experience Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setExperienceLevel(lvl)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold capitalize border transition-all ${
                    experienceLevel === lvl
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500'
                      : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Commitment & Total Duration */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-indigo-500" />
                <span>Daily Study Goal</span>
              </label>
              <select
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-900 dark:text-zinc-100"
              >
                <option value={15}>15 Minutes / day (Micro)</option>
                <option value={30}>30 Minutes / day (Standard)</option>
                <option value={45}>45 Minutes / day (Recommended)</option>
                <option value={60}>60 Minutes / day (Intensive)</option>
                <option value={90}>90 Minutes / day (Immersion)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                <span>Curriculum Depth</span>
              </label>
              <select
                value={totalWeeks}
                onChange={(e) => setTotalWeeks(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-900 dark:text-zinc-100"
              >
                <option value={4}>4 Weeks (Fast-track)</option>
                <option value={6}>6 Weeks (Comprehensive)</option>
                <option value={8}>8 Weeks (Mastery)</option>
                <option value={12}>12 Weeks (Full Capstone)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            id="btn-confirm-generate-roadmap"
            disabled={isGenerating || !topic.trim()}
            onClick={() => handleGenerate()}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Synthesizing Roadmap...' : 'Generate Roadmap'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
