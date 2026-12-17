import React, { useState } from 'react';
import {
  HelpCircle,
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  Award,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Send,
  AlertCircle,
  Flame,
  Check,
  X,
  Play,
  Zap,
} from 'lucide-react';
import { Quiz, QuizQuestion, QuizSubmission, Roadmap } from '../types';
import { saveQuizSubmission } from '../lib/storage';
import confetti from 'canvas-confetti';

interface QuizViewProps {
  roadmap: Roadmap;
  onUpdateRoadmap: (updated: Roadmap) => void;
  onOpenCoachWithContext: (contextText: string) => void;
  userId?: string;
  onQuizSubmitted?: (submission: QuizSubmission) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  roadmap,
  onUpdateRoadmap,
  onOpenCoachWithContext,
  userId,
  onQuizSubmitted,
}) => {
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState<boolean>(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizResult, setQuizResult] = useState<QuizSubmission | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'incorrect' | 'correct'>('all');

  // Find concepts for selected week
  let selectedWeekObj = roadmap.stages
    .flatMap((s) => s.weeks)
    .find((w) => w.weekNumber === selectedWeek);
  const conceptsCovered =
    selectedWeekObj?.days
      .flatMap((d) => d.tasks)
      .flatMap((t) => t.keyTakeaways) || [];

  const stageForWeek =
    roadmap.stages.find((s) => s.weeks.some((w) => w.weekNumber === selectedWeek))?.title ||
    'Core Foundations';

  const handleGenerateQuiz = async () => {
    setIsLoadingQuiz(true);
    setUserAnswers({});
    setQuizSubmitted(false);
    setQuizResult(null);
    setCurrentQuestionIdx(0);

    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: roadmap.topic,
          weekNumber: selectedWeek,
          stageTitle: stageForWeek,
          conceptsCovered: conceptsCovered.slice(0, 10),
          questionsCount: 20,
        }),
      });

      const data = await response.json();
      if (data.quiz && data.quiz.questions?.length > 0) {
        setActiveQuiz(data.quiz);
      } else {
        throw new Error('Failed to generate questions');
      }
    } catch (err) {
      console.error('Quiz generate error:', err);
      // Fallback 20-question generation
      const fallbackQuestions: QuizQuestion[] = Array.from({ length: 20 }, (_, i) => {
        const type = i % 3 === 0 ? 'multiple_choice' : i % 3 === 1 ? 'true_false' : 'short_answer';
        if (type === 'multiple_choice') {
          return {
            id: `q_${i + 1}`,
            type: 'multiple_choice',
            question: `What is a core best practice in ${roadmap.topic} for solving architectural problems in Week ${selectedWeek}?`,
            options: [
              `Encapsulate modules with clean abstraction layers`,
              `Store all mutable state in global un-scoped variables`,
              `Bypass automated tests during rapid iterations`,
              `Rely strictly on single-threaded blocking scripts`,
            ],
            correctAnswer: `Encapsulate modules with clean abstraction layers`,
            explanation: `Encapsulation ensures decoupled, testable, and maintainable software architecture in ${roadmap.topic}.`,
          };
        } else if (type === 'true_false') {
          return {
            id: `q_${i + 1}`,
            type: 'true_false',
            question: `True or False: Regular unit testing and continuous validation prevent regression in ${roadmap.topic}.`,
            options: ['True', 'False'],
            correctAnswer: 'True',
            explanation: `Testing provides confidence during refactoring and verifies contract compliance.`,
          };
        } else {
          return {
            id: `q_${i + 1}`,
            type: 'short_answer',
            question: `In 1-2 sentences, what is the primary benefit of modular structure in ${roadmap.topic}?`,
            options: [],
            correctAnswer: `It provides reusability, reduced bug surface, and high maintainability.`,
            explanation: `Modularity allows components to be tested in isolation and composed cleanly.`,
          };
        }
      });

      setActiveQuiz({
        id: `quiz_w${selectedWeek}_fallback`,
        topic: roadmap.topic,
        weekNumber: selectedWeek,
        stageTitle: stageForWeek,
        totalQuestions: 20,
        questions: fallbackQuestions,
      });
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const handleSelectAnswer = (questionId: string, answer: string) => {
    if (quizSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;

    let correctCount = 0;
    const gradedQuestions: QuizQuestion[] = activeQuiz.questions.map((q) => {
      const uAns = (userAnswers[q.id] || '').trim();
      let isCorrect = false;

      if (q.type === 'multiple_choice' || q.type === 'true_false') {
        isCorrect = uAns.toLowerCase() === q.correctAnswer.trim().toLowerCase();
      } else {
        // Short answer simple semantic check
        const cleanUser = uAns.toLowerCase();
        const keywords = q.correctAnswer.toLowerCase().split(' ').filter((w) => w.length > 3);
        const matchCount = keywords.filter((k) => cleanUser.includes(k)).length;
        isCorrect = cleanUser.length > 5 && (matchCount >= 1 || cleanUser === q.correctAnswer.toLowerCase());
      }

      if (isCorrect) correctCount++;

      return {
        ...q,
        userAnswer: uAns,
        isCorrect,
      };
    });

    const total = activeQuiz.questions.length;
    const percentage = Math.round((correctCount / total) * 100);
    const passed = percentage >= 70;

    const submission: QuizSubmission = {
      id: `sub_${Date.now()}`,
      quizId: activeQuiz.id,
      topic: activeQuiz.topic,
      weekNumber: activeQuiz.weekNumber,
      score: correctCount,
      totalQuestions: total,
      percentage,
      passed,
      completedAt: new Date().toISOString(),
      questions: gradedQuestions,
    };

    setQuizResult(submission);
    setQuizSubmitted(true);
    saveQuizSubmission(submission, userId);
    onQuizSubmitted?.(submission);

    // Update active roadmap week quiz status
    const updatedRoadmap = { ...roadmap };
    updatedRoadmap.stages.forEach((stage) => {
      stage.weeks.forEach((week) => {
        if (week.weekNumber === selectedWeek) {
          week.weeklyQuizCompleted = true;
          week.weeklyQuizScore = percentage;
          week.weeklyQuizPassed = passed;
        }
      });
    });
    onUpdateRoadmap(updatedRoadmap);

    if (passed) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const currentQ = activeQuiz?.questions[currentQuestionIdx];
  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 backdrop-blur border border-purple-400/30 text-xs font-bold text-purple-200">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Weekly 20-Question Comprehensive Examination</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Week {selectedWeek} Mastery Diagnostic
          </h1>

          <p className="text-xs sm:text-sm text-purple-100/80 leading-relaxed">
            Assess your understanding across Multiple Choice, True/False, and Short-Answer problem solving for{' '}
            <strong>{roadmap.topic}</strong>. Includes AI grading and step-by-step diagnostic feedback.
          </p>
        </div>

        {/* Week Selector Dropdown & Launch */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <select
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(Number(e.target.value))}
            disabled={isLoadingQuiz || (activeQuiz !== null && !quizSubmitted)}
            className="px-3 py-2 rounded-xl bg-white/10 text-white border border-white/20 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            {roadmap.stages
              .flatMap((s) => s.weeks)
              .map((w) => (
                <option key={w.weekNumber} value={w.weekNumber} className="text-zinc-900">
                  Week {w.weekNumber}: {w.title}
                </option>
              ))}
          </select>

          <button
            id="btn-generate-20q-quiz"
            onClick={handleGenerateQuiz}
            disabled={isLoadingQuiz}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-xs font-bold transition-all shadow-md disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isLoadingQuiz ? 'Generating AI Quiz...' : activeQuiz ? 'Regenerate Quiz' : 'Start 20-Question Quiz'}</span>
          </button>
        </div>
      </div>

      {/* No Quiz Active Screen */}
      {!activeQuiz && !isLoadingQuiz && (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto shadow-inner">
            <HelpCircle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Ready to Test Your Mastery for Week {selectedWeek}?
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mt-1">
              Click the button below to generate a 20-question personalized test based on your weekly tasks, milestones, and concepts.
            </p>
          </div>

          <button
            onClick={handleGenerateQuiz}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors shadow-md"
          >
            <Play className="w-4 h-4" />
            <span>Generate & Start Week {selectedWeek} Quiz</span>
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoadingQuiz && (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
          <Sparkles className="w-8 h-8 mx-auto text-purple-500 animate-spin" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            CogniPath AI is analyzing Week {selectedWeek} lessons...
          </h3>
          <p className="text-xs text-zinc-500">
            Synthesizing 20 high-yield questions across MCQ, True/False, and short-answer reasoning.
          </p>
        </div>
      )}

      {/* Active Quiz Runner */}
      {activeQuiz && !quizSubmitted && currentQ && (
        <div className="space-y-6">
          {/* Question Progress Bar & Navigator */}
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-zinc-700 dark:text-zinc-300">
                Question {currentQuestionIdx + 1} of {activeQuiz.questions.length}
              </span>
              <span className="text-purple-600 dark:text-purple-400">
                {answeredCount}/{activeQuiz.questions.length} Answered
              </span>
            </div>

            {/* Linear Progress */}
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-purple-600 h-full rounded-full transition-all duration-300"
                style={{
                  width: `${((currentQuestionIdx + 1) / activeQuiz.questions.length) * 100}%`,
                }}
              />
            </div>

            {/* Quick Question Bubble Navigator */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {activeQuiz.questions.map((q, idx) => {
                const isAnswered = !!userAnswers[q.id];
                const isCurrent = idx === currentQuestionIdx;
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentQuestionIdx(idx)}
                    className={`w-7 h-7 rounded-lg text-[11px] font-bold transition-all ${
                      isCurrent
                        ? 'bg-purple-600 text-white ring-2 ring-purple-400'
                        : isAnswered
                        ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Question Box */}
          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                {currentQ.type.replace('_', ' ')}
              </span>
              <span className="text-xs text-zinc-400">1 Point</span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
              {currentQ.question}
            </h3>

            {/* Multiple Choice Options */}
            {currentQ.type === 'multiple_choice' && (
              <div className="space-y-3">
                {currentQ.options.map((opt, oIdx) => {
                  const isSelected = userAnswers[currentQ.id] === opt;
                  return (
                    <button
                      key={oIdx}
                      onClick={() => handleSelectAnswer(currentQ.id, opt)}
                      className={`w-full p-4 rounded-xl text-left text-xs sm:text-sm border transition-all flex items-center justify-between ${
                        isSelected
                          ? 'border-purple-600 bg-purple-50/70 dark:bg-purple-950/50 text-purple-900 dark:text-purple-100 font-semibold shadow-xs ring-1 ring-purple-500'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900'
                      }`}
                    >
                      <span>{opt}</span>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                          isSelected
                            ? 'border-purple-600 bg-purple-600 text-white'
                            : 'border-zinc-400 dark:border-zinc-600'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* True/False Options */}
            {currentQ.type === 'true_false' && (
              <div className="grid grid-cols-2 gap-4">
                {['True', 'False'].map((val) => {
                  const isSelected = userAnswers[currentQ.id] === val;
                  return (
                    <button
                      key={val}
                      onClick={() => handleSelectAnswer(currentQ.id, val)}
                      className={`p-4 rounded-xl text-center text-sm font-bold border transition-all ${
                        isSelected
                          ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 ring-2 ring-purple-500'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Short Answer Input */}
            {currentQ.type === 'short_answer' && (
              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={userAnswers[currentQ.id] || ''}
                  onChange={(e) => handleSelectAnswer(currentQ.id, e.target.value)}
                  placeholder="Type your explanation or concise answer here..."
                  className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <span className="text-[11px] text-zinc-400">
                  Focus on key principles, accuracy, and clear terminology.
                </span>
              </div>
            )}

            {/* Navigation & Submit Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <button
                onClick={() => setCurrentQuestionIdx((p) => Math.max(0, p - 1))}
                disabled={currentQuestionIdx === 0}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {currentQuestionIdx < activeQuiz.questions.length - 1 ? (
                <button
                  onClick={() =>
                    setCurrentQuestionIdx((p) => Math.min(activeQuiz.questions.length - 1, p + 1))
                  }
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors shadow-xs"
                >
                  <span>Next Question</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  id="btn-submit-weekly-quiz"
                  onClick={handleSubmitQuiz}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-md"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit 20-Question Exam</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quiz Results Dashboard */}
      {quizSubmitted && quizResult && (
        <div className="space-y-6">
          {/* Result Score Banner */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                <Award className="w-3.5 h-3.5" />
                <span>Week {quizResult.weekNumber} Diagnostic Results</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100">
                {quizResult.passed
                  ? '🎉 Mastery Achieved! Excellent Work!'
                  : '📘 Good Attempt! Practice & Consolidate'}
              </h2>

              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-xl">
                {quizResult.passed
                  ? `You passed with an impressive ${quizResult.percentage}%. Your weekly milestone has been verified and logged in your learning journey.`
                  : `You scored ${quizResult.percentage}%. Review the explanations below, then review weak areas in the Smart Revision tab before retaking.`}
              </p>
            </div>

            <div className="flex flex-col items-center md:items-end justify-center p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 shrink-0">
              <div className="text-3xl sm:text-4xl font-black text-purple-600 dark:text-purple-400">
                {quizResult.percentage}%
              </div>
              <div className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mt-1">
                {quizResult.score} of {quizResult.totalQuestions} Questions Correct
              </div>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-2 ${
                  quizResult.passed
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                }`}
              >
                {quizResult.passed ? 'PASSED (Mastered)' : 'NEEDS REVISION'}
              </span>
            </div>
          </div>

          {/* Filter & Diagnostic List */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  Question-by-Question Explanations:
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setFilterMode('all')}
                  className={`px-3 py-1 rounded-lg font-semibold ${
                    filterMode === 'all'
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  All ({quizResult.questions.length})
                </button>
                <button
                  onClick={() => setFilterMode('incorrect')}
                  className={`px-3 py-1 rounded-lg font-semibold ${
                    filterMode === 'incorrect'
                      ? 'bg-rose-600 text-white'
                      : 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                  }`}
                >
                  Incorrect ({quizResult.questions.filter((q) => !q.isCorrect).length})
                </button>
                <button
                  onClick={() => setFilterMode('correct')}
                  className={`px-3 py-1 rounded-lg font-semibold ${
                    filterMode === 'correct'
                      ? 'bg-emerald-600 text-white'
                      : 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                  }`}
                >
                  Correct ({quizResult.questions.filter((q) => q.isCorrect).length})
                </button>
              </div>
            </div>

            {/* Questions Detailed Breakdown */}
            <div className="space-y-4">
              {quizResult.questions
                .filter((q) => {
                  if (filterMode === 'incorrect') return !q.isCorrect;
                  if (filterMode === 'correct') return q.isCorrect;
                  return true;
                })
                .map((q, idx) => (
                  <div
                    key={q.id}
                    className={`p-5 rounded-2xl border ${
                      q.isCorrect
                        ? 'bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                        : 'bg-rose-50/30 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {q.isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                        )}
                      </div>

                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {q.question}
                          </h4>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              q.isCorrect
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-300'
                            }`}
                          >
                            {q.isCorrect ? 'Correct (+1)' : 'Incorrect (0)'}
                          </span>
                        </div>

                        {/* Responses */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                          <div className="p-2.5 rounded-lg bg-white/70 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700">
                            <span className="text-[10px] font-semibold text-zinc-400 uppercase block">
                              Your Answer:
                            </span>
                            <span
                              className={`font-medium ${
                                q.isCorrect
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : 'text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {q.userAnswer || '(No answer provided)'}
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg bg-white/70 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700">
                            <span className="text-[10px] font-semibold text-zinc-400 uppercase block">
                              Correct Key:
                            </span>
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {q.correctAnswer}
                            </span>
                          </div>
                        </div>

                        {/* Educational Explanation */}
                        <div className="p-3 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-700/80 text-xs space-y-1">
                          <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-bold">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>AI Diagnostic Explanation</span>
                          </div>
                          <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                            {q.explanation}
                          </p>
                        </div>

                        <div className="flex justify-end pt-1">
                          <button
                            onClick={() =>
                              onOpenCoachWithContext(
                                `I need help understanding this quiz question: "${q.question}". The correct answer is "${q.correctAnswer}". Can you explain in simple terms?`
                              )
                            }
                            className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <Zap className="w-3 h-3 text-yellow-500" />
                            <span>Ask Coach for Deeper Walkthrough</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Action Bottom */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
              <button
                onClick={handleGenerateQuiz}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake / Generate New 20 Questions</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
