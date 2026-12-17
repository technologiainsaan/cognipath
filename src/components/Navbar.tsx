import React, { useState } from 'react';
import {
  Compass,
  Flame,
  Clock,
  Sparkles,
  BookOpen,
  Calendar,
  BarChart3,
  Award,
  RotateCcw,
  HelpCircle,
  PlusCircle,
  ChevronDown,
  Sun,
  Moon,
  Bell,
  CheckCircle2,
  Library,
  User,
  Zap,
  Trash2,
} from 'lucide-react';
import { NavigationTab, Roadmap, UserProfile } from '../types';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface NavbarProps {
  currentTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  allRoadmaps: Roadmap[];
  activeRoadmap: Roadmap | null;
  onSelectRoadmap: (id: string) => void;
  onDeleteRoadmap?: (id: string) => void;
  onOpenCreateModal: () => void;
  onOpenPromptHero?: () => void;
  onLogout?: () => void;
  user: UserProfile;
  onOpenProfile: () => void;
  onOpenCoach: () => void;
  onOpenProfilesDirectory?: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenTimer?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  allRoadmaps = [],
  activeRoadmap,
  onSelectRoadmap,
  onDeleteRoadmap,
  onOpenCreateModal,
  onOpenPromptHero,
  onLogout,
  user,
  onOpenProfile,
  onOpenCoach,
  onOpenProfilesDirectory,
  theme,
  onToggleTheme,
  onOpenTimer,
}) => {
  const [courseDropdownOpen, setCourseDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [roadmapToDelete, setRoadmapToDelete] = useState<Roadmap | null>(null);

  const navItems: { id: NavigationTab; label: string; icon: any }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Compass },
    { id: 'roadmap', label: 'Roadmap', icon: BookOpen },
    { id: 'revision', label: 'Smart Revision', icon: RotateCcw },
    { id: 'quiz', label: 'Weekly Quiz', icon: HelpCircle },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'resources', label: 'Resources', icon: Library },
    { id: 'final', label: 'Final Journey', icon: Award },
  ];

  return (
    <header
      id="main-app-header"
      className="sticky top-0 z-40 w-full border-b transition-colors bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Left: Brand Logo & Active Course Selector */}
          <div className="flex items-center gap-4">
            <button
              id="btn-brand-logo"
              onClick={() => onSelectTab('dashboard')}
              className="flex items-center gap-2.5 focus:outline-none group text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-indigo-600 to-sky-600 dark:from-indigo-400 dark:to-sky-400 bg-clip-text text-transparent">
                  CogniPath
                </span>
                <span className="block text-[10px] font-medium text-zinc-500 dark:text-zinc-400 -mt-1 tracking-wider uppercase">
                  AI Learning Coach
                </span>
              </div>
            </button>

            {/* Course Selector Dropdown */}
            <div className="relative">
              <button
                id="btn-select-course-dropdown"
                onClick={() => setCourseDropdownOpen(!courseDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-700/80 border border-zinc-200 dark:border-zinc-700 transition-colors max-w-[180px] md:max-w-[240px] truncate"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                <span className="truncate text-zinc-800 dark:text-zinc-200">
                  {activeRoadmap?.topic || 'Select Course'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500 shrink-0 ml-auto" />
              </button>

              {courseDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setCourseDropdownOpen(false)}
                  />
                  <div className="absolute left-0 mt-2 w-72 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl z-50 py-2 divide-y divide-zinc-100 dark:divide-zinc-800">
                    <div className="px-3 py-1.5 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      My Learning Roadmaps
                    </div>
                    <div className="max-h-64 overflow-y-auto py-1">
                      {allRoadmaps.map((rm) => {
                        const isActive = rm.id === activeRoadmap?.id;
                        return (
                          <div
                            key={rm.id}
                            className={`group w-full px-3 py-2 text-xs flex items-center justify-between transition-colors ${
                              isActive
                                ? 'bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold'
                                : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80'
                            }`}
                          >
                            {/* Roadmap Selector Click Area */}
                            <button
                              type="button"
                              onClick={() => {
                                onSelectRoadmap(rm.id);
                                setCourseDropdownOpen(false);
                              }}
                              className="flex-1 text-left min-w-0 pr-2 focus:outline-none"
                            >
                              <div className="flex items-center gap-1.5">
                                {isActive && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                )}
                                <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">{rm.topic}</p>
                              </div>
                              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block mt-0.5">
                                {rm.stages.length} Stages • {rm.dailyMinutesTarget}m/day
                              </span>
                            </button>

                            {/* Action Buttons: Delete Plan */}
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                id={`btn-delete-roadmap-${rm.id}`}
                                type="button"
                                title={`Delete "${rm.topic}"`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRoadmapToDelete(rm);
                                  setCourseDropdownOpen(false);
                                }}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 dark:hover:text-red-400 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="p-2 space-y-1.5">
                      <button
                        id="btn-create-new-roadmap-dropdown"
                        onClick={() => {
                          setCourseDropdownOpen(false);
                          if (onOpenPromptHero) {
                            onOpenPromptHero();
                          } else {
                            onOpenCreateModal();
                          }
                        }}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm"
                      >
                        <PlusCircle className="w-4 h-4" />
                        Learn Something New (AI Prompt)
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Quick "Learn New Skill" button on desktop */}
            {onOpenPromptHero && (
              <button
                id="btn-navbar-learn-new-skill"
                onClick={onOpenPromptHero}
                className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                title="Prompt AI for a new learning roadmap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>+ Learn New Skill</span>
              </button>
            )}
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Quick Stats, Timer, AI Coach & User */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak Counter */}
            <div
              title={`${user.currentStreak} Day Learning Streak!`}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-xs font-bold shadow-xs cursor-default"
            >
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
              <span>{user.currentStreak}d</span>
            </div>

            {/* AI Coach Toggle Button */}
            <button
              id="btn-toggle-ai-coach-drawer"
              onClick={onOpenCoach}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-indigo-50 to-sky-50 dark:from-indigo-950/60 dark:to-sky-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:border-indigo-400 transition-all shadow-xs"
            >
              <Zap className="w-3.5 h-3.5 text-indigo-500 fill-indigo-400" />
              <span className="hidden md:inline">Ask Coach</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                id="btn-notifications-toggle"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-600 rounded-full" />
              </button>

              {notificationsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotificationsOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl z-50 p-3">
                    <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-zinc-800">
                      <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        Coach Reminders
                      </span>
                      <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                        Active Plan
                      </span>
                    </div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50">
                        <p className="font-semibold text-indigo-950 dark:text-indigo-200">
                          🎯 Daily Learning Goal: {user.dailyGoalMinutes} min
                        </p>
                        <p className="text-[11px] text-indigo-700 dark:text-indigo-300 mt-0.5">
                          Keep your {user.currentStreak}-day streak alive by completing today's tasks.
                        </p>
                      </div>
                      <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/50">
                        <p className="font-semibold text-amber-950 dark:text-amber-200">
                          🔄 Smart Revision System Ready
                        </p>
                        <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-0.5">
                          Missed tasks are automatically queued to prevent knowledge gaps.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              id="btn-theme-toggle"
              onClick={onToggleTheme}
              className="p-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              title="Toggle Light / Dark mode"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            {/* User Profile Avatar / Google Profile */}
            <button
              id="btn-user-profile-avatar"
              onClick={onOpenProfile}
              className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-indigo-500/50 transition-all cursor-pointer"
              title="Google Profile & Settings"
            >
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
              />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="lg:hidden flex items-center gap-1 py-2 overflow-x-auto no-scrollbar border-t border-zinc-100 dark:border-zinc-800/60">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <Icon className="w-3 h-3" />
                {item.label}
              </button>
            );
          })}
        </div>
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
    </header>
  );
};
