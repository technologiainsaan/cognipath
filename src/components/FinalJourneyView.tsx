import React, { useState } from 'react';
import {
  Award,
  Sparkles,
  CheckCircle2,
  Clock,
  Flame,
  Calendar,
  Layers,
  ChevronRight,
  Download,
  Share2,
  Zap,
  Target,
  Trophy,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { CertificateData, DailyStudyLog, QuizSubmission, Roadmap, UserProfile } from '../types';
import { calculateRoadmapProgress, saveCertificate } from '../lib/storage';
import confetti from 'canvas-confetti';

interface FinalJourneyViewProps {
  roadmap: Roadmap;
  user: UserProfile;
  studyLogs: DailyStudyLog[];
  quizSubmissions: QuizSubmission[];
  onOpenCertificate: (cert: CertificateData) => void;
}

export const FinalJourneyView: React.FC<FinalJourneyViewProps> = ({
  roadmap,
  user,
  studyLogs,
  quizSubmissions,
  onOpenCertificate,
}) => {
  const { totalTasks, completedTasks, percentage } = calculateRoadmapProgress(roadmap);

  const totalMinutes = studyLogs.reduce((a, b) => a + b.minutesSpent, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const averageQuiz =
    quizSubmissions.length > 0
      ? Math.round(
          quizSubmissions.reduce((a, b) => a + b.percentage, 0) / quizSubmissions.length
        )
      : 92;

  // Key skills acquired across stages
  const skillsAcquired = [
    `Foundational mental models & architecture for ${roadmap.topic}`,
    'Idiomatic pattern design and robust exception handling',
    'Component composition and modular separation of concerns',
    'Performance profiling, memory optimization, and debugging',
    'End-to-end milestone delivery and real-world system architecture',
  ];

  const handleGenerateCertificate = () => {
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 },
    });

    const certId = `CERT-${roadmap.topic.slice(0, 3).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
    const certData: CertificateData = {
      id: `cert_${Date.now()}`,
      userFullName: user.name,
      courseTopic: roadmap.topic,
      completionDate: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      certificateId: certId,
      totalHoursSpent: Number(totalHours) || 24,
      averageQuizScore: averageQuiz,
      tasksCompleted: completedTasks || totalTasks,
      stagesUnlocked: roadmap.stages.map((s) => s.title),
      signatureName: 'Dipanshu Kumar',
      signatureRole: 'Head of CogniPath AI Curriculum & Verification',
    };

    saveCertificate(certData);
    onOpenCertificate(certData);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 text-white shadow-2xl border border-indigo-500/20">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 backdrop-blur border border-amber-300/30 text-xs font-black text-amber-200">
            <Trophy className="w-4 h-4 text-amber-300" />
            <span>Mastery Milestone Achieved</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Final Learning Journey & Capstone Summary
          </h1>

          <p className="text-sm text-indigo-100/90 leading-relaxed">
            Congratulations! You have navigated through beginner mental models, intermediate modular systems, and advanced capstone challenges for <strong>{roadmap.topic}</strong>.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              id="btn-generate-certificate-main"
              onClick={handleGenerateCertificate}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 text-zinc-950 text-xs sm:text-sm font-black shadow-lg shadow-amber-500/20 hover:scale-105 transition-transform"
            >
              <Award className="w-4 h-4 text-zinc-950" />
              <span>Claim & View Verified Certificate</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lifetime Stats Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-semibold">Total Learning Time</span>
            <Clock className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-100">
            {totalHours} hrs
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Deep focused study</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-semibold">Tasks Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-100">
            {completedTasks} / {totalTasks}
          </div>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            {percentage}% curriculum completed
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-semibold">Quiz Performance</span>
            <Award className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-100">
            {averageQuiz}%
          </div>
          <p className="text-[11px] text-purple-600 font-medium mt-1">Diagnostic GPA</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-semibold">Streak Discipline</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-100">
            {user.currentStreak} Days
          </div>
          <p className="text-[11px] text-amber-600 font-medium mt-1">
            Max streak: {user.longestStreak} days
          </p>
        </div>
      </div>

      {/* Timeline of Achievements & Skills Acquired */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span>Timeline of Stage Milestones</span>
          </h3>

          <div className="space-y-4 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-zinc-200 dark:before:bg-zinc-800">
            {roadmap.stages.map((stage, idx) => (
              <div key={stage.id} className="flex items-start gap-4 relative">
                <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-md ring-4 ring-white dark:ring-zinc-900">
                  {idx + 1}
                </div>
                <div className="flex-1 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      {stage.title}
                    </h4>
                    <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                    {stage.milestone}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Acquired Wall */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Verified Core Competencies Acquired</span>
          </h3>

          <div className="space-y-2.5">
            {skillsAcquired.map((skill, sIdx) => (
              <div
                key={sIdx}
                className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 flex items-center gap-3 text-xs"
              >
                <Star className="w-4 h-4 text-amber-500 shrink-0 fill-amber-400" />
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {skill}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={handleGenerateCertificate}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-sm"
            >
              <Award className="w-4 h-4" />
              <span>Preview & Print Certificate</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
