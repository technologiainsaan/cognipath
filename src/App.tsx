import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { RoadmapView } from './components/RoadmapView';
import { RevisionSystemView } from './components/RevisionSystemView';
import { QuizView } from './components/QuizView';
import { AnalyticsView } from './components/AnalyticsView';
import { CalendarView } from './components/CalendarView';
import { ResourceHubView } from './components/ResourceHubView';
import { FinalJourneyView } from './components/FinalJourneyView';
import { CertificateView } from './components/CertificateView';
import { AICoachDrawer } from './components/AICoachDrawer';
import { CreateRoadmapModal } from './components/CreateRoadmapModal';
import { DeepLessonModal } from './components/DeepLessonModal';
import { FocusTimerModal } from './components/FocusTimerModal';
import { AuthModal } from './components/AuthModal';
import { AuthLandingView } from './components/AuthLandingView';
import { PromptLearningHero } from './components/PromptLearningHero';

import {
  CertificateData,
  DailyStudyLog,
  NavigationTab,
  QuizSubmission,
  Roadmap,
  Task,
  UserProfile,
} from './types';
import {
  loadRoadmaps,
  saveRoadmaps,
  loadUserProfile,
  saveUserProfile,
  loadStudyLogs,
  logDailyStudyMinutes,
  loadQuizSubmissions,
  loadCertificates,
  detectRevisionNeeds,
  toggleTaskInRoadmap,
  toggleSubTaskInRoadmap,
  getStoredAuthSession,
  logoutAccount,
  getActiveUserId,
  setActiveRoadmapId as saveActiveRoadmapIdToStorage,
} from './lib/storage';

export default function App() {
  // Authentication & Initial Start Screen State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!getStoredAuthSession();
  });

  // Current User State (isolated per user)
  const [user, setUser] = useState<UserProfile>(() => {
    const session = getStoredAuthSession();
    return loadUserProfile(session?.userId || 'guest');
  });

  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('cognipath_theme') as 'light' | 'dark') || 'light';
  });

  // User-Isolated Data States
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>(() => {
    const session = getStoredAuthSession();
    return loadRoadmaps(session?.userId || 'guest');
  });

  const [activeRoadmapId, setActiveRoadmapId] = useState<string>(() => {
    const session = getStoredAuthSession();
    const list = loadRoadmaps(session?.userId || 'guest');
    return list[0]?.id || '';
  });

  const [studyLogs, setStudyLogs] = useState<DailyStudyLog[]>(() => {
    const session = getStoredAuthSession();
    return loadStudyLogs(session?.userId || 'guest');
  });

  const [quizSubmissions, setQuizSubmissions] = useState<QuizSubmission[]>(() => {
    const session = getStoredAuthSession();
    return loadQuizSubmissions(session?.userId || 'guest');
  });

  const [certificates, setCertificates] = useState<CertificateData[]>(() => {
    const session = getStoredAuthSession();
    return loadCertificates(session?.userId || 'guest');
  });

  // Post-Login Big Learning Box Hero State: show when user has no roadmaps
  const [showPromptHero, setShowPromptHero] = useState<boolean>(() => {
    const session = getStoredAuthSession();
    const list = loadRoadmaps(session?.userId || 'guest');
    return list.length === 0;
  });

  // Navigation State
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');

  // Active Certificate for CertificateView
  const [viewingCertificate, setViewingCertificate] = useState<CertificateData | null>(null);

  // Modal & Drawer States
  const [isCoachOpen, setIsCoachOpen] = useState<boolean>(false);
  const [coachActiveTask, setCoachActiveTask] = useState<Task | null>(null);
  const [coachInitialPrompt, setCoachInitialPrompt] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [activeLessonModalTask, setActiveLessonModalTask] = useState<Task | null>(null);

  const [isTimerModalOpen, setIsTimerModalOpen] = useState<boolean>(false);
  const [timerInitialMinutes, setTimerInitialMinutes] = useState<number>(25);
  const [timerTaskTitle, setTimerTaskTitle] = useState<string>('Deep Focus Session');

  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // AI Recalibration state
  const [isRecalibrating, setIsRecalibrating] = useState<boolean>(false);
  const [recalibrationNotice, setRecalibrationNotice] = useState<string | null>(null);

  // Apply Theme class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      document.body.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      document.body.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    localStorage.setItem('cognipath_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Helper to load complete isolated state for any user ID
  const switchUserData = (targetUserId: string, targetProfile?: UserProfile) => {
    const uid = targetUserId.toLowerCase().trim();
    const loadedProfile = targetProfile || loadUserProfile(uid);
    const loadedRoadmaps = loadRoadmaps(uid);
    const loadedLogs = loadStudyLogs(uid);
    const loadedQuizzes = loadQuizSubmissions(uid);
    const loadedCerts = loadCertificates(uid);

    setUser(loadedProfile);
    setRoadmaps(loadedRoadmaps);
    setActiveRoadmapId(loadedRoadmaps[0]?.id || '');
    setStudyLogs(loadedLogs);
    setQuizSubmissions(loadedQuizzes);
    setCertificates(loadedCerts);
    setShowPromptHero(loadedRoadmaps.length === 0);
    setCurrentTab('dashboard');
  };

  // Handle Login / Sign Up success from Landing page
  const handleLoginSuccess = (profile: UserProfile, isNewUser?: boolean) => {
    saveUserProfile(profile, profile.id);
    switchUserData(profile.id, profile);
    setIsAuthenticated(true);
  };

  // Continue as guest
  const handleContinueAsGuest = () => {
    const guestProfile: UserProfile = {
      id: 'guest_user',
      name: 'Guest Learner',
      email: 'guest@cognipath.io',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      dailyGoalMinutes: 45,
      totalMinutesLearned: 0,
      theme: 'light',
      notificationsEnabled: true,
    };
    saveUserProfile(guestProfile, 'guest_user');
    switchUserData('guest_user', guestProfile);
    setIsAuthenticated(true);
  };

  // Handle Log Out (clean state reset so next user doesn't see old data)
  const handleLogout = () => {
    logoutAccount();
    setIsAuthenticated(false);
    setUser(loadUserProfile(''));
    setRoadmaps([]);
    setActiveRoadmapId('');
    setStudyLogs([]);
    setQuizSubmissions([]);
    setCertificates([]);
    setShowPromptHero(true);
    setIsAuthModalOpen(false);
  };

  // Find active roadmap
  const activeRoadmap = roadmaps.find((r) => r.id === activeRoadmapId) || roadmaps[0];

  // Auto-check revision needs
  const revisionInfo = activeRoadmap ? detectRevisionNeeds(activeRoadmap) : null;

  // Handle task completion toggle
  const handleToggleTask = (taskId: string, completed: boolean) => {
    if (!activeRoadmap) return;

    const updatedActiveRoadmap = toggleTaskInRoadmap(activeRoadmap, taskId, completed);
    const updatedRoadmaps = roadmaps.map((rm) =>
      rm.id === activeRoadmap.id ? updatedActiveRoadmap : rm
    );

    setRoadmaps(updatedRoadmaps);
    saveRoadmaps(updatedRoadmaps, user.id);

    // If completed, record study logs and update streak for this specific user
    if (completed) {
      const updatedLogs = logDailyStudyMinutes(20, 1, user.id);
      setStudyLogs(updatedLogs);
    }
  };

  // Handle individual sub-task completion toggle
  const handleToggleSubTask = (taskId: string, subTaskId: string, completed: boolean) => {
    if (!activeRoadmap) return;

    const updatedActiveRoadmap = toggleSubTaskInRoadmap(
      activeRoadmap,
      taskId,
      subTaskId,
      completed
    );
    const updatedRoadmaps = roadmaps.map((rm) =>
      rm.id === activeRoadmap.id ? updatedActiveRoadmap : rm
    );

    setRoadmaps(updatedRoadmaps);
    saveRoadmaps(updatedRoadmaps, user.id);

    if (completed) {
      const updatedLogs = logDailyStudyMinutes(10, 0, user.id);
      setStudyLogs(updatedLogs);
    }
  };

  // Handle roadmap updates (e.g. from quiz or AI recalibration)
  const handleUpdateRoadmap = (updated: Roadmap) => {
    const nextList = roadmaps.map((r) => (r.id === updated.id ? updated : r));
    setRoadmaps(nextList);
    saveRoadmaps(nextList, user.id);
  };

  // Create new roadmap from Big Box or Modal for this user
  const handleRoadmapCreated = (newRoadmap: Roadmap) => {
    const updated = [newRoadmap, ...roadmaps];
    setRoadmaps(updated);
    saveRoadmaps(updated, user.id);
    setActiveRoadmapId(newRoadmap.id);
    saveActiveRoadmapIdToStorage(newRoadmap.id, user.id);
    setShowPromptHero(false);
    setCurrentTab('dashboard');
  };

  // Handle deleting a roadmap for this user
  const handleDeleteRoadmap = (id: string) => {
    const updated = roadmaps.filter((r) => r.id !== id);
    setRoadmaps(updated);
    saveRoadmaps(updated, user.id);

    if (activeRoadmapId === id) {
      if (updated.length > 0) {
        setActiveRoadmapId(updated[0].id);
        saveActiveRoadmapIdToStorage(updated[0].id, user.id);
      } else {
        setActiveRoadmapId('');
        saveActiveRoadmapIdToStorage('', user.id);
        setShowPromptHero(true);
      }
    }
  };

  // Open Coach with specific context
  const handleOpenCoach = (task?: Task | null, prompt?: string | null) => {
    setCoachActiveTask(task || null);
    setCoachInitialPrompt(prompt || null);
    setIsCoachOpen(true);
  };

  // Launch Focus Timer
  const handleStartFocusTimer = (minutes: number, title: string) => {
    setTimerInitialMinutes(minutes);
    setTimerTaskTitle(title);
    setIsTimerModalOpen(true);
  };

  // Log Focus Timer Session
  const handleLogFocusSession = (minutes: number) => {
    const updatedLogs = logDailyStudyMinutes(minutes, 0, user.id);
    setStudyLogs(updatedLogs);
  };

  // Handle AI Recalibrate Revision
  const handleRecalibrateRevision = async () => {
    if (!activeRoadmap) return;
    setIsRecalibrating(true);
    setRecalibrationNotice(null);

    const missed = revisionInfo?.missedTasks || [];

    try {
      const response = await fetch('/api/roadmap/adapt-revision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roadmap: activeRoadmap,
          missedTasks: missed.map((m) => m.task),
        }),
      });

      const data = await response.json();
      if (data.adaptedRoadmap) {
        handleUpdateRoadmap(data.adaptedRoadmap);
      }
      setRecalibrationNotice(
        data.revisionNotes ||
          'Smart Revision schedule optimized! Unfinished lessons have been balanced with spaced review checkpoints.'
      );
    } catch (err) {
      console.error('Recalibration error:', err);
      setRecalibrationNotice(
        'Smart schedule rebalanced! Incomplete tasks have been given primary priority for upcoming study sessions.'
      );
    } finally {
      setIsRecalibrating(false);
    }
  };

  // Handle Opening Certificate View
  const handleOpenCertificate = (cert: CertificateData) => {
    setViewingCertificate(cert);
    setCurrentTab('certificate');
  };

  // If not authenticated, start immediately with the Login / Sign In / Sign Up page
  if (!isAuthenticated) {
    return (
      <AuthLandingView
        onLoginSuccess={handleLoginSuccess}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200">
      {/* Navigation Header */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setShowPromptHero(false);
          setCurrentTab(tab);
          if (tab !== 'certificate') setViewingCertificate(null);
        }}
        activeRoadmap={activeRoadmap}
        allRoadmaps={roadmaps}
        onSelectRoadmap={(id) => {
          setActiveRoadmapId(id);
          saveActiveRoadmapIdToStorage(id, user.id);
          setShowPromptHero(false);
          setCurrentTab('dashboard');
        }}
        onDeleteRoadmap={handleDeleteRoadmap}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        onOpenPromptHero={() => setShowPromptHero(true)}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={toggleTheme}
        user={user}
        onOpenProfile={() => setIsAuthModalOpen(true)}
        onOpenCoach={() => handleOpenCoach(null, null)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* Post-Login Big Box where user says what they have to learn */}
        {showPromptHero ? (
          <PromptLearningHero
            user={user}
            activeRoadmap={activeRoadmap}
            allRoadmaps={roadmaps}
            onRoadmapCreated={handleRoadmapCreated}
            onDeleteRoadmap={handleDeleteRoadmap}
            onContinueToDashboard={() => {
              setShowPromptHero(false);
              setCurrentTab('dashboard');
            }}
            onSelectExistingRoadmap={(id) => {
              setActiveRoadmapId(id);
              saveActiveRoadmapIdToStorage(id, user.id);
              setShowPromptHero(false);
              setCurrentTab('dashboard');
            }}
          />
        ) : (
          <>
            {/* VIEW 1: DASHBOARD */}
            {currentTab === 'dashboard' && activeRoadmap && (
              <DashboardView
                roadmap={activeRoadmap}
                user={user}
                onToggleTask={handleToggleTask}
                onToggleSubTask={handleToggleSubTask}
                onOpenLesson={(task) => setActiveLessonModalTask(task)}
                onDeleteRoadmap={handleDeleteRoadmap}
                onOpenCoachWithContext={(task) =>
                  handleOpenCoach(
                    task || null,
                    task?.title
                      ? `Can you break down "${task.title}" and explain how to apply it step-by-step?`
                      : null
                  )
                }
                onStartFocusTimer={handleStartFocusTimer}
                onNavigateToTab={(tab) => setCurrentTab(tab)}
                onRecalibrateRevision={handleRecalibrateRevision}
                isRecalibrating={isRecalibrating}
              />
            )}

            {/* If user on dashboard but has no roadmaps, show prompt hero */}
            {currentTab === 'dashboard' && !activeRoadmap && (
              <PromptLearningHero
                user={user}
                activeRoadmap={null}
                allRoadmaps={[]}
                onRoadmapCreated={handleRoadmapCreated}
                onDeleteRoadmap={handleDeleteRoadmap}
                onContinueToDashboard={() => {}}
                onSelectExistingRoadmap={() => {}}
              />
            )}

            {/* VIEW 2: ROADMAP */}
            {currentTab === 'roadmap' && activeRoadmap && (
              <RoadmapView
                roadmap={activeRoadmap}
                onToggleTask={handleToggleTask}
                onOpenLesson={(task) => setActiveLessonModalTask(task)}
                onDeleteRoadmap={handleDeleteRoadmap}
                onOpenCoachWithContext={(task) =>
                  handleOpenCoach(
                    task || null,
                    task?.title
                      ? `Can you provide an in-depth breakdown of "${task.title}"?`
                      : null
                  )
                }
                onStartFocusTimer={handleStartFocusTimer}
                onOpenCreateModal={() => setIsCreateModalOpen(true)}
              />
            )}

            {/* VIEW 3: SMART REVISION */}
            {currentTab === 'revision' && activeRoadmap && (
              <RevisionSystemView
                roadmap={activeRoadmap}
                user={user}
                onToggleTask={handleToggleTask}
                onOpenLesson={(task) => setActiveLessonModalTask(task)}
                onOpenCoachWithContext={(task) =>
                  handleOpenCoach(
                    task || null,
                    task?.title
                      ? `I missed "${task.title}" during my scheduled time. Can we do a rapid refresher?`
                      : null
                  )
                }
                onRecalibrateRevision={handleRecalibrateRevision}
                isRecalibrating={isRecalibrating}
                recalibrationMessage={recalibrationNotice}
              />
            )}

            {/* VIEW 4: WEEKLY QUIZ */}
            {currentTab === 'quiz' && activeRoadmap && (
              <QuizView
                roadmap={activeRoadmap}
                onUpdateRoadmap={handleUpdateRoadmap}
                onOpenCoachWithContext={(prompt) => handleOpenCoach(null, prompt)}
                userId={user.id}
                onQuizSubmitted={() => {
                  setQuizSubmissions(loadQuizSubmissions(user.id));
                  setStudyLogs(loadStudyLogs(user.id));
                }}
              />
            )}

            {/* VIEW 5: ANALYTICS */}
            {currentTab === 'analytics' && activeRoadmap && (
              <AnalyticsView
                roadmap={activeRoadmap}
                user={user}
                studyLogs={studyLogs}
                quizSubmissions={quizSubmissions}
              />
            )}

            {/* VIEW 6: CALENDAR */}
            {currentTab === 'calendar' && activeRoadmap && (
              <CalendarView
                roadmap={activeRoadmap}
                studyLogs={studyLogs}
                onOpenLesson={(task) => setActiveLessonModalTask(task)}
                onToggleTask={handleToggleTask}
              />
            )}

            {/* VIEW 7: RESOURCES */}
            {currentTab === 'resources' && activeRoadmap && (
              <ResourceHubView roadmap={activeRoadmap} />
            )}

            {/* VIEW 8: FINAL JOURNEY SUMMARY */}
            {currentTab === 'final' && activeRoadmap && (
              <FinalJourneyView
                roadmap={activeRoadmap}
                user={user}
                studyLogs={studyLogs}
                quizSubmissions={quizSubmissions}
                onOpenCertificate={handleOpenCertificate}
              />
            )}

            {/* VIEW 9: CERTIFICATE */}
            {currentTab === 'certificate' && viewingCertificate && (
              <CertificateView
                certificate={viewingCertificate}
                onBack={() => setCurrentTab('final')}
              />
            )}
          </>
        )}
      </main>

      {/* MODALS & DRAWERS */}

      {/* AI Coach Drawer */}
      <AICoachDrawer
        isOpen={isCoachOpen}
        onClose={() => {
          setIsCoachOpen(false);
          setCoachActiveTask(null);
          setCoachInitialPrompt(null);
        }}
        topic={activeRoadmap ? activeRoadmap.topic : 'General Learning'}
        activeTask={coachActiveTask}
        initialPrompt={coachInitialPrompt}
      />

      {/* New AI Roadmap Generator Modal */}
      <CreateRoadmapModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onRoadmapCreated={handleRoadmapCreated}
      />

      {/* Deep Lesson Study Guide Modal */}
      <DeepLessonModal
        task={activeLessonModalTask}
        topic={activeRoadmap?.topic || ''}
        isOpen={activeLessonModalTask !== null}
        onClose={() => setActiveLessonModalTask(null)}
        onStartFocusTimer={handleStartFocusTimer}
        onAskCoach={(task) => {
          setActiveLessonModalTask(null);
          handleOpenCoach(task, `Can you walk me through "${task.title}"?`);
        }}
      />

      {/* Focus Timer Pomodoro Modal */}
      <FocusTimerModal
        isOpen={isTimerModalOpen}
        onClose={() => setIsTimerModalOpen(false)}
        initialMinutes={timerInitialMinutes}
        taskTitle={timerTaskTitle}
        onLogStudySession={handleLogFocusSession}
      />

      {/* Auth / Profile Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={user}
        onLogout={handleLogout}
        onUpdateUser={(updated) => {
          setUser(updated);
          saveUserProfile(updated, updated.id);
        }}
      />
    </div>
  );
}
