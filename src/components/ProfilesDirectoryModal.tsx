import React, { useState, useEffect } from 'react';
import {
  Users,
  X,
  Search,
  CheckCircle2,
  Clock,
  Flame,
  BookOpen,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  KeyRound,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Settings,
  Shield,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import {
  getAllRegisteredProfilesSummary,
  deleteUserProfileAccount,
  ProfileSummary,
  setStoredAuthSession,
  getRegisteredAccounts,
  isUserAdmin,
  verifyAdminPasscode,
  setAdminPasscode,
  resetAdminPasscodeToDefault,
  hasCustomAdminPasscode,
  setAccountAdminRole,
  ADMIN_SESSION_STORAGE_KEY,
} from '../lib/storage';
import { UserProfile } from '../types';

interface ProfilesDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserId?: string;
  onSelectProfile: (profile: UserProfile) => void;
  onOpenCreateAccount?: () => void;
}

export const ProfilesDirectoryModal: React.FC<ProfilesDirectoryModalProps> = ({
  isOpen,
  onClose,
  currentUserId = 'guest',
  onSelectProfile,
}) => {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profiles, setProfiles] = useState<ProfileSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // In-modal custom deletion confirmation to avoid iframe window.confirm blocking
  const [profilePendingDelete, setProfilePendingDelete] = useState<ProfileSummary | null>(null);

  // Change passkey sub-mode
  const [showSettings, setShowSettings] = useState(false);
  const [newPasscode, setNewPasscode] = useState('');
  const [passcodeSuccess, setPasscodeSuccess] = useState<string | null>(null);

  const reloadProfiles = () => {
    const list = getAllRegisteredProfilesSummary();
    setProfiles(list);
  };

  useEffect(() => {
    if (isOpen) {
      // Check if user is already an admin or session unlocked
      const alreadyAdmin =
        isUserAdmin(currentUserId) ||
        sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY) === 'true';

      setIsAdminAuthenticated(alreadyAdmin);
      setPasscodeInput('');
      setAuthError(null);
      setFeedback(null);
      setShowSettings(false);
      setProfilePendingDelete(null);

      if (alreadyAdmin) {
        reloadProfiles();
      }
    }
  }, [isOpen, currentUserId]);

  if (!isOpen) return null;

  const handleVerifyAdminPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (verifyAdminPasscode(passcodeInput)) {
      setIsAdminAuthenticated(true);
      try {
        sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, 'true');
      } catch (err) {}
      reloadProfiles();
      setFeedback({ text: 'Admin identity verified. Full data access granted.', type: 'success' });
    } else {
      setAuthError('Incorrect passcode. The old passkey is no longer valid; please enter the active admin passcode.');
    }
  };

  const handleLockSession = () => {
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch (err) {}
    setPasscodeInput('');
    setFeedback({ text: 'Admin session locked.', type: 'success' });
  };

  const handleChangePasskey = (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeSuccess(null);
    const res = setAdminPasscode(newPasscode);
    if (res.success) {
      setPasscodeSuccess(`Passcode successfully changed to "${newPasscode.trim()}". The old passkey has been deactivated.`);
      setNewPasscode('');
    } else {
      setFeedback({ text: res.message || 'Failed to update passcode.', type: 'error' });
    }
  };

  const handleResetPasskeyToDefault = () => {
    const res = resetAdminPasscodeToDefault();
    if (res.success) {
      setPasscodeSuccess(res.message || 'Passcode reset to default (admin123).');
      setNewPasscode('');
    }
  };

  const handleToggleAdminRole = (userId: string, currentRole?: string) => {
    if (userId === 'guest') return;
    const shouldMakeAdmin = currentRole !== 'admin';
    const success = setAccountAdminRole(userId, shouldMakeAdmin);
    if (success) {
      setFeedback({
        text: `Role for @${userId} updated to ${shouldMakeAdmin ? 'Admin' : 'Learner'}.`,
        type: 'success',
      });
      reloadProfiles();
    }
  };

  const filteredProfiles = profiles.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.userId.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.roadmaps.some((r) => r.topic.toLowerCase().includes(q))
    );
  });

  const handleSwitchToProfile = (profileSummary: ProfileSummary) => {
    if (profileSummary.userId === currentUserId) {
      setFeedback({ text: `You are already logged in as @${profileSummary.userId}`, type: 'success' });
      return;
    }

    if (profileSummary.isGuest) {
      // Guest login
      const guestProfile: UserProfile = {
        id: 'guest',
        name: 'Guest Learner',
        email: 'guest@cognipath.local',
        avatar: profileSummary.avatar,
        currentStreak: profileSummary.currentStreak,
        longestStreak: profileSummary.longestStreak,
        lastActiveDate: new Date().toISOString().split('T')[0],
        dailyGoalMinutes: profileSummary.dailyGoalMinutes || 45,
        totalMinutesLearned: profileSummary.totalMinutesLearned || 0,
        theme: 'light',
        notificationsEnabled: true,
        role: 'user',
        isAdmin: false,
      };
      setStoredAuthSession(null);
      onSelectProfile(guestProfile);
      onClose();
      return;
    }

    const accounts = getRegisteredAccounts();
    const targetAccount = accounts.find((a) => a.userId === profileSummary.userId);

    if (targetAccount) {
      setStoredAuthSession(targetAccount);
    }

    const isTargetAdmin = isUserAdmin(targetAccount);

    const fullProfile: UserProfile = {
      id: profileSummary.userId,
      name: profileSummary.name,
      email: profileSummary.email,
      avatar: profileSummary.avatar,
      currentStreak: profileSummary.currentStreak,
      longestStreak: profileSummary.longestStreak,
      lastActiveDate: new Date().toISOString().split('T')[0],
      dailyGoalMinutes: profileSummary.dailyGoalMinutes,
      totalMinutesLearned: profileSummary.totalMinutesLearned,
      theme: 'light',
      notificationsEnabled: true,
      role: isTargetAdmin ? 'admin' : 'user',
      isAdmin: isTargetAdmin,
    };

    onSelectProfile(fullProfile);
    onClose();
  };

  const handleRequestDelete = (e: React.MouseEvent, profile: ProfileSummary) => {
    e.stopPropagation();
    if (profile.userId === 'guest') return;
    setProfilePendingDelete(profile);
  };

  const handleConfirmDelete = () => {
    if (!profilePendingDelete) return;
    const userIdToDelete = profilePendingDelete.userId;
    
    const res = deleteUserProfileAccount(userIdToDelete);
    if (res.success) {
      setFeedback({ text: res.message || `Account @${userIdToDelete} deleted.`, type: 'success' });
      
      // If deleted account was current active user, switch back to guest
      if (userIdToDelete === currentUserId) {
        const guestProfile: UserProfile = {
          id: 'guest',
          name: 'Guest Learner',
          email: 'guest@cognipath.local',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=guest',
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDate: new Date().toISOString().split('T')[0],
          dailyGoalMinutes: 45,
          totalMinutesLearned: 0,
          theme: 'light',
          notificationsEnabled: true,
          role: 'user',
          isAdmin: false,
        };
        setStoredAuthSession(null);
        onSelectProfile(guestProfile);
      }

      reloadProfiles();
    } else {
      setFeedback({ text: res.message || 'Failed to delete profile.', type: 'error' });
    }
    setProfilePendingDelete(null);
  };

  const totalLearners = profiles.length;
  const totalRoadmapsAll = profiles.reduce((sum, p) => sum + p.roadmapsCount, 0);
  const totalAdmins = profiles.filter((p) => p.role === 'admin' || p.isAdmin).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden z-10 max-h-[92vh] flex flex-col text-zinc-900 dark:text-zinc-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  Admin Learner Directory
                </h2>
                {isAdminAuthenticated ? (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Admin Access
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Protected
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Authorized administrator console for learner data and account oversight
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdminAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={() => setShowSettings(!showSettings)}
                  title="Admin Settings & Passkey"
                  className={`p-2 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    showSettings
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400'
                      : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline">Passkey</span>
                </button>

                <button
                  type="button"
                  onClick={handleLockSession}
                  title="Lock Admin Session"
                  className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                >
                  <Lock className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              id="btn-close-profiles-directory"
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* In-Modal Delete Confirmation Overlay */}
        {profilePendingDelete && (
          <div className="p-4 sm:p-5 bg-rose-50 dark:bg-rose-950/70 border-b border-rose-200 dark:border-rose-900/80 animate-in slide-in-from-top-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-rose-900 dark:text-rose-200">
                    Confirm Deletion of Account: @{profilePendingDelete.userId} ({profilePendingDelete.name})
                  </h4>
                  <p className="text-[11px] text-rose-700 dark:text-rose-300">
                    This will permanently delete this account, along with {profilePendingDelete.roadmapsCount} course roadmap(s) and all study logs.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => setProfilePendingDelete(null)}
                  className="px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="btn-confirm-delete-account"
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Permanently</span>
                </button>
              </div>
            </div>
          </div>
        )}

            {/* LOCKED STATE: Admin Authentication Gate */}
        {!isAdminAuthenticated ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-6 flex-1 overflow-y-auto">
            <div className="w-16 h-16 rounded-3xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-inner">
              <Lock className="w-8 h-8" />
            </div>

            <div className="max-w-md space-y-2">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                Admin Authentication Required
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                User accounts, study metrics, and registered credentials are protected. Please enter your active Admin Passcode to access the learner directory.
              </p>
            </div>

            <form onSubmit={handleVerifyAdminPasscode} className="w-full max-w-sm space-y-4">
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
                  <span>Admin Master Passcode</span>
                  <span className="text-[11px] text-zinc-400 font-normal">
                    {hasCustomAdminPasscode() ? (
                      <span className="text-amber-600 dark:text-amber-400 font-medium">Custom Passcode Active</span>
                    ) : (
                      <>Default: <code className="bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded font-mono">admin123</code></>
                    )}
                  </span>
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Enter active admin passcode"
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode(!showPasscode)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs flex items-center gap-2 text-left animate-in fade-in">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                id="btn-unlock-admin-directory"
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-semibold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>Verify & Unlock Admin Access</span>
              </button>

              <p className="text-[11px] text-zinc-400">
                Only authenticated administrators can view cross-user learner profiles.
              </p>
            </form>
          </div>
        ) : (
          /* UNLOCKED STATE: Full Admin Directory */
          <>
            {/* Admin Settings Drawer if active */}
            {showSettings && (
              <div className="p-5 bg-indigo-50/60 dark:bg-indigo-950/30 border-b border-indigo-100 dark:border-indigo-900/50 animate-in slide-in-from-top-2">
                <form onSubmit={handleChangePasskey} className="max-w-md mx-auto space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      Update Admin Master Passcode
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSettings(false)}
                      className="text-[11px] text-zinc-500 hover:underline cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Changing the master passcode deactivates the previous code immediately. Only the new passcode will be accepted.
                  </p>

                  <div className="flex gap-2">
                    <input
                      id="input-new-admin-passcode"
                      type="text"
                      value={newPasscode}
                      onChange={(e) => setNewPasscode(e.target.value)}
                      placeholder="Enter new master passkey (min 4 chars)"
                      className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono"
                    />
                    <button
                      id="btn-update-admin-passkey"
                      type="submit"
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-semibold shrink-0 cursor-pointer shadow-xs transition-all flex items-center gap-1.5"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Update Passkey</span>
                    </button>
                  </div>

                  {hasCustomAdminPasscode() && (
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-amber-600 dark:text-amber-400">
                        A custom passcode is currently active.
                      </span>
                      <button
                        type="button"
                        onClick={handleResetPasskeyToDefault}
                        className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Reset to default (admin123)
                      </button>
                    </div>
                  )}

                  {passcodeSuccess && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 font-medium animate-in fade-in">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{passcodeSuccess}</span>
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* Stats & Search Bar */}
            <div className="p-6 pb-3 border-b border-zinc-100 dark:border-zinc-800 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 block">Total Profiles</span>
                  <span className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">{totalLearners}</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 block">Enrolled Courses</span>
                  <span className="text-base sm:text-lg font-bold text-indigo-600 dark:text-indigo-400">{totalRoadmapsAll}</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 block">Admin Accounts</span>
                  <span className="text-base sm:text-lg font-bold text-purple-600 dark:text-purple-400">{totalAdmins}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search profile by handle (@id), name, email, or roadmap topic..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
                <button
                  type="button"
                  onClick={reloadProfiles}
                  title="Refresh profiles list"
                  className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {feedback && (
                <div
                  className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{feedback.text}</span>
                </div>
              )}
            </div>

            {/* Scrollable Profiles List */}
            <div className="p-6 overflow-y-auto space-y-3.5 flex-1">
              {filteredProfiles.length === 0 ? (
                <div className="text-center py-10 space-y-2">
                  <Users className="w-8 h-8 mx-auto text-zinc-400" />
                  <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">No profiles found</p>
                  <p className="text-xs text-zinc-500">Try adjusting your search criteria.</p>
                </div>
              ) : (
                filteredProfiles.map((p) => {
                  const isCurrent = p.userId === currentUserId;
                  const isAdminUser = p.role === 'admin' || p.isAdmin;
                  return (
                    <div
                      key={p.userId}
                      className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                        isCurrent
                          ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800 shadow-xs ring-1 ring-indigo-500/20'
                          : 'bg-white dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      {/* Left: Avatar & Profile Info */}
                      <div className="flex items-start gap-3.5 min-w-0">
                        <img
                          src={p.avatar}
                          alt={p.name}
                          className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
                        />

                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 truncate">{p.name}</h3>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">@{p.userId}</span>

                            {isAdminUser && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center gap-1">
                                <Shield className="w-3 h-3" />
                                Admin
                              </span>
                            )}

                            {isCurrent && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Active Session
                              </span>
                            )}

                            {p.isGuest && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                                Guest
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                            {p.email} • Registered: {p.createdAt ? p.createdAt.split('T')[0] : 'Recent'}
                          </p>

                          {/* Roadmaps summary chips */}
                          <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md">
                              <BookOpen className="w-3 h-3" />
                              {p.roadmapsCount} {p.roadmapsCount === 1 ? 'Course' : 'Courses'}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md">
                              <Flame className="w-3 h-3" />
                              {p.currentStreak}d Streak
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                              <Clock className="w-3 h-3" />
                              {p.dailyGoalMinutes}m/day ({p.totalMinutesLearned}m total)
                            </span>
                          </div>

                          {p.roadmaps.length > 0 && (
                            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 pt-1 truncate">
                              <strong>Roadmaps:</strong> {p.roadmaps.map((r) => r.topic).join(', ')}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2 shrink-0 self-end md:self-center flex-wrap">
                        {!p.isGuest && (
                          <button
                            type="button"
                            onClick={() => handleToggleAdminRole(p.userId, p.role)}
                            title={isAdminUser ? 'Demote to regular learner' : 'Promote to Admin'}
                            className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                              isAdminUser
                                ? 'border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40'
                                : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                            }`}
                          >
                            <Shield className="w-3 h-3" />
                            <span>{isAdminUser ? 'Admin' : 'Make Admin'}</span>
                          </button>
                        )}

                        {!isCurrent ? (
                          <button
                            id={`btn-switch-profile-${p.userId}`}
                            type="button"
                            onClick={() => handleSwitchToProfile(p)}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Switch</span>
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40">
                            Active
                          </span>
                        )}

                        {!p.isGuest && (
                          <button
                            id={`btn-delete-profile-${p.userId}`}
                            type="button"
                            onClick={(e) => handleRequestDelete(e, p)}
                            title={`Delete profile @${p.userId}`}
                            className="p-2 rounded-xl text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 pointer-events-none" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Admin View: Individual user roadmaps and study history are isolated per account namespace.</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Close Console
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
