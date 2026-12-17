import React, { useState } from 'react';
import { Sparkles, Sun, Moon, ArrowRight, ShieldCheck, CheckCircle2, User, Mail, X } from 'lucide-react';
import { UserProfile } from '../types';
import { loginWithGoogle, getRegisteredAccounts } from '../lib/storage';

interface AuthLandingViewProps {
  onLoginSuccess: (user: UserProfile, isNewUser?: boolean) => void;
  onContinueAsGuest?: () => void;
  onOpenProfilesDirectory?: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const GoogleIcon = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export const AuthLandingView: React.FC<AuthLandingViewProps> = ({
  onLoginSuccess,
  theme,
  onToggleTheme,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Quick recent accounts from local storage if available
  const existingAccounts = getRegisteredAccounts().slice(0, 3);

  const handleQuickSignIn = (account?: { name: string; email: string; avatar?: string }) => {
    setIsLoading(true);
    const targetEmail = account?.email || googleEmail.trim() || 'learner@gmail.com';
    const targetName = account?.name || googleName.trim() || targetEmail.split('@')[0];

    setTimeout(() => {
      const res = loginWithGoogle({
        name: targetName,
        email: targetEmail,
        avatar: account?.avatar,
      });
      setIsLoading(false);
      setIsModalOpen(false);
      onLoginSuccess(res.profile, false);
    }, 400);
  };

  const handleOpenGooglePrompt = () => {
    // If there is already an existing account, open modal to confirm or pick; otherwise one-click sign in dialog
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#111111] text-zinc-900 dark:text-zinc-100 flex flex-col justify-between transition-colors duration-200">
      {/* Top Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 sm:py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-sky-500 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-zinc-900 dark:text-zinc-100">
              CogniPath
            </span>
            <span className="block text-[9px] font-semibold text-indigo-600 dark:text-indigo-400 -mt-0.5 uppercase tracking-wider">
              AI Learning Coach
            </span>
          </div>
        </div>

        <button
          id="btn-theme-toggle"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Centered Sign In Area */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md mx-auto text-center space-y-8">
          {/* Brand Icon */}
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center text-white shadow-xl shadow-indigo-500/25 ring-8 ring-indigo-50 dark:ring-indigo-950/40">
              <Sparkles className="w-8 h-8" />
            </div>
          </div>

          {/* Heading */}
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
              Welcome to CogniPath
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto leading-relaxed">
              Personalized AI roadmaps, adaptive daily study plans, smart revision, and verified certificates.
            </p>
          </div>

          {/* The Single Google Sign-In Action */}
          <div className="space-y-4 pt-2">
            <button
              id="btn-google-signin"
              onClick={handleOpenGooglePrompt}
              disabled={isLoading}
              className="w-full py-4 px-6 rounded-2xl bg-white dark:bg-zinc-900 border-2 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-800 dark:text-zinc-100 font-semibold text-sm sm:text-base transition-all duration-200 flex items-center justify-center gap-3.5 shadow-md hover:shadow-lg active:scale-[0.99] cursor-pointer disabled:opacity-60"
            >
              <GoogleIcon />
              <span>{isLoading ? 'Signing in with Google...' : 'Sign in with Google'}</span>
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Safe, secure & one-click access via Google</span>
            </div>
          </div>
        </div>
      </main>

      {/* Google Sign-In Popup Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <GoogleIcon />
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Sign in with Google</h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">to continue to CogniPath</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* If recent accounts exist */}
            {existingAccounts.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
                  Choose an account
                </span>
                <div className="space-y-1.5">
                  {existingAccounts.map((acc) => (
                    <button
                      key={acc.userId}
                      onClick={() => handleQuickSignIn(acc)}
                      disabled={isLoading}
                      className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500 dark:hover:border-indigo-400 bg-zinc-50 dark:bg-zinc-800/60 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 transition-all flex items-center gap-3 text-left cursor-pointer"
                    >
                      <img
                        src={acc.avatar}
                        alt={acc.name}
                        className="w-9 h-9 rounded-full object-cover border border-zinc-300 dark:border-zinc-700"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">{acc.name}</p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">{acc.email}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />
                    </button>
                  ))}
                </div>
                <div className="text-center pt-1 text-[11px] text-zinc-400">or use another Google account below</div>
              </div>
            )}

            {/* Custom Google details input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleQuickSignIn();
              }}
              className="space-y-3.5 text-left"
            >
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400 block">
                  Google Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={googleName}
                    onChange={(e) => setGoogleName(e.target.value)}
                    placeholder="e.g. Alex Johnson"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400 block">
                  Google Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    placeholder="e.g. alex@gmail.com"
                    required
                    autoFocus
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
              >
                <span>{isLoading ? 'Connecting to Google...' : 'Continue to CogniPath'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Clean Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-4 text-center text-xs text-zinc-400 dark:text-zinc-600 flex items-center justify-center gap-4">
        <span>© 2026 CogniPath AI</span>
        <span>•</span>
        <span>Privacy Policy</span>
        <span>•</span>
        <span>Terms of Service</span>
      </footer>
    </div>
  );
};
