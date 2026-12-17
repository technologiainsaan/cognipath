import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  Clock,
  Sparkles,
  Zap,
  CheckCircle2,
  ExternalLink,
  Code,
  Layers,
  Lightbulb,
  Play,
  RotateCw,
} from 'lucide-react';
import { Task } from '../types';

interface DeepLessonModalProps {
  task: Task | null;
  topic: string;
  isOpen: boolean;
  onClose: () => void;
  onStartFocusTimer: (minutes: number, title: string) => void;
  onAskCoach: (task: Task) => void;
}

export const DeepLessonModal: React.FC<DeepLessonModalProps> = ({
  task,
  topic,
  isOpen,
  onClose,
  onStartFocusTimer,
  onAskCoach,
}) => {
  const [activeTab, setActiveTab] = useState<'guide' | 'flashcards' | 'challenge'>('guide');
  const [detailedContent, setDetailedContent] = useState<string | null>(null);
  const [flashcards, setFlashcards] = useState<Array<{ q: string; a: string }>>([]);
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (task && isOpen) {
      fetchDeepDive(task);
    } else {
      setDetailedContent(null);
      setFlashcards([]);
      setFlippedCards({});
    }
  }, [task, isOpen]);

  const fetchDeepDive = async (currentTask: Task) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/lesson/expand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          taskTitle: currentTask.title,
          taskDescription: currentTask.description,
        }),
      });

      const data = await response.json();
      const content = data.detailedGuide || data.content;
      if (content) {
        setDetailedContent(content);
      }
      if (data.flashcards && data.flashcards.length > 0) {
        setFlashcards(data.flashcards);
      } else {
        setFlashcards([
          {
            q: `What is the core principle behind ${currentTask.title}?`,
            a: currentTask.description,
          },
          {
            q: `Why is this topic critical for mastering ${topic}?`,
            a: `It establishes fundamental mental models and prevents architectural bottlenecks in later stages.`,
          },
          {
            q: `How do you verify your mastery of ${currentTask.title}?`,
            a: `By writing tests, creating minimal reproducible examples, and passing the weekly diagnostic quiz.`,
          },
        ]);
      }
    } catch (err) {
      console.error('Failed to load deep dive guide:', err);
      setDetailedContent(
        `## 🎯 Overview of ${currentTask.title}\n\n${currentTask.description}\n\n### 💡 Key Takeaways\n${(
          currentTask.keyTakeaways || []
        )
          .map((k) => `- ${k}`)
          .join('\n')}\n\n### 🛠️ Practice Protocol\n1. Review the conceptual primitives\n2. Implement a 15-minute toy implementation\n3. Record notes in your spaced repetition journal.`
      );
      setFlashcards([
        {
          q: `Core objective of ${currentTask.title}?`,
          a: currentTask.description,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFlashcard = (idx: number) => {
    setFlippedCards((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  if (!isOpen || !task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4 shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                {task.difficulty}
              </span>
              <span className="text-xs text-zinc-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-sky-500" />
                {task.estimatedMinutes} Minutes
              </span>
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              {task.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2 shrink-0">
          <button
            onClick={() => setActiveTab('guide')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'guide'
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            Study Guide & Theory
          </button>
          <button
            onClick={() => setActiveTab('flashcards')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'flashcards'
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            Active Flashcards ({flashcards.length})
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs sm:text-sm">
          {isLoading && (
            <div className="py-16 text-center space-y-3">
              <Sparkles className="w-8 h-8 mx-auto text-indigo-600 animate-spin" />
              <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                CogniPath AI is synthesizing customized lesson walkthrough...
              </p>
            </div>
          )}

          {!isLoading && activeTab === 'guide' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-850/60 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {detailedContent || task.description}
              </div>

              {/* Key Takeaways */}
              {task.keyTakeaways && task.keyTakeaways.length > 0 && (
                <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-2">
                  <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span>Key Takeaways to Memorize</span>
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-zinc-700 dark:text-zinc-300 text-xs">
                    {task.keyTakeaways.map((takeaway, idx) => (
                      <li key={idx}>{takeaway}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Curated Resources */}
              {task.resources && task.resources.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Recommended Learning Resources
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {task.resources.map((res, rIdx) => (
                      <a
                        key={rIdx}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-600 flex items-center justify-between text-xs transition-colors bg-white dark:bg-zinc-900"
                      >
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate pr-2">
                          {res.title}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {!isLoading && activeTab === 'flashcards' && (
            <div className="space-y-4">
              <p className="text-xs text-zinc-500">
                Click any flashcard to flip between question and verified answer key.
              </p>
              <div className="grid grid-cols-1 gap-3">
                {flashcards.map((fc, idx) => {
                  const isFlipped = !!flippedCards[idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => toggleFlashcard(idx)}
                      className={`w-full p-5 rounded-2xl text-left border transition-all shadow-xs ${
                        isFlipped
                          ? 'bg-indigo-900 text-white border-indigo-700'
                          : 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 dark:border-zinc-800">
                        <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                          {isFlipped ? 'Answer / Solution' : `Flashcard #${idx + 1}`}
                        </span>
                        <RotateCw className="w-3.5 h-3.5 opacity-60" />
                      </div>
                      <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                        {isFlipped ? fc.a : fc.q}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            onClick={() => onAskCoach(task)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200"
          >
            <Zap className="w-4 h-4 text-yellow-500" />
            <span>Ask AI Coach</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onStartFocusTimer(task.estimatedMinutes, task.title)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-sm"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Focus Timer ({task.estimatedMinutes}m)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
