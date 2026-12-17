import { Roadmap, UserProfile, DailyStudyLog, QuizSubmission, CertificateData, Task, SubTask, UserAccount } from '../types';
import { PRESET_ROADMAPS } from '../data/presetRoadmaps';

const STORAGE_KEYS = {
  ACCOUNTS: 'cognipath_accounts_v1',
  AUTH_SESSION: 'cognipath_auth_session_v1',
};

export const INITIAL_ACCOUNTS: UserAccount[] = [];

export const DEFAULT_USER: UserProfile = {
  id: 'guest',
  name: 'Learner',
  email: '',
  avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=learner',
  currentStreak: 1,
  longestStreak: 1,
  lastActiveDate: new Date().toISOString().split('T')[0],
  totalMinutesLearned: 0,
  theme: 'light',
  dailyGoalMinutes: 45,
  notificationsEnabled: true,
};

// -------------------------------------------------------------
// Per-User Storage Namespace Helpers
// -------------------------------------------------------------

export function getActiveUserId(): string {
  const session = getStoredAuthSession();
  if (session && session.userId) {
    return session.userId.toLowerCase().trim();
  }
  return 'guest';
}

export function getUserStorageKey(baseKey: string, userId?: string): string {
  const uid = (userId || getActiveUserId()).toLowerCase().trim();
  return `cognipath_${baseKey}_${uid}`;
}

// -------------------------------------------------------------
// Per-User Roadmaps & Active Roadmap
// -------------------------------------------------------------

export function loadRoadmaps(userId?: string): Roadmap[] {
  const key = getUserStorageKey('roadmaps', userId);
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed.map((r) => enrichRoadmapWithSubTasks(r));
      }
    }
  } catch (e) {
    console.error('Failed to load roadmaps from storage:', e);
  }

  // If user is guest and nothing is stored yet, provide preset starter roadmaps
  const uid = (userId || getActiveUserId()).toLowerCase().trim();
  if (uid === 'guest') {
    const enrichedPresets = PRESET_ROADMAPS.map((r) => enrichRoadmapWithSubTasks(r));
    saveRoadmaps(enrichedPresets, uid);
    return enrichedPresets;
  }

  // For any registered user, start with their own clean empty list (0 roadmaps)
  return [];
}

export function saveRoadmaps(roadmaps: Roadmap[], userId?: string): void {
  const key = getUserStorageKey('roadmaps', userId);
  try {
    localStorage.setItem(key, JSON.stringify(roadmaps));
  } catch (e) {
    console.error('Failed to save roadmaps to storage:', e);
  }
}

export function deleteRoadmapFromStorage(id: string, userId?: string): Roadmap[] {
  const current = loadRoadmaps(userId);
  const updated = current.filter((r) => r.id !== id);
  saveRoadmaps(updated, userId);
  return updated;
}

export function getActiveRoadmapId(userId?: string): string {
  const key = getUserStorageKey('active_roadmap_id', userId);
  const stored = localStorage.getItem(key);
  if (stored) return stored;
  const list = loadRoadmaps(userId);
  const fallback = list[0]?.id || '';
  if (fallback) {
    setActiveRoadmapId(fallback, userId);
  }
  return fallback;
}

export function setActiveRoadmapId(id: string, userId?: string): void {
  const key = getUserStorageKey('active_roadmap_id', userId);
  localStorage.setItem(key, id);
}

// -------------------------------------------------------------
// Per-User Profile
// -------------------------------------------------------------

export function loadUserProfile(userId?: string): UserProfile {
  const uid = (userId || getActiveUserId()).toLowerCase().trim();
  const key = getUserStorageKey('user_profile', uid);
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return { ...DEFAULT_USER, ...JSON.parse(stored) };
    }
  } catch (e) {
    console.error('Failed to load user profile:', e);
  }

  // If profile not saved yet, check registered accounts
  const accounts = getRegisteredAccounts();
  const acc = accounts.find((a) => a.userId.toLowerCase() === uid || a.email.toLowerCase() === uid);
  if (acc) {
    const initialProfile: UserProfile = {
      id: acc.userId,
      name: acc.name,
      email: acc.email,
      avatar: acc.avatar,
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      dailyGoalMinutes: acc.dailyGoalMinutes || 45,
      totalMinutesLearned: 0,
      theme: 'light',
      notificationsEnabled: true,
    };
    saveUserProfile(initialProfile, uid);
    return initialProfile;
  }

  const defaultProfile = { ...DEFAULT_USER, id: uid };
  saveUserProfile(defaultProfile, uid);
  return defaultProfile;
}

export function saveUserProfile(user: UserProfile, userId?: string): void {
  const uid = (userId || user.id || getActiveUserId()).toLowerCase().trim();
  const key = getUserStorageKey('user_profile', uid);
  try {
    localStorage.setItem(key, JSON.stringify(user));
  } catch (e) {
    console.error('Failed to save user profile:', e);
  }
}

// -------------------------------------------------------------
// Per-User Study Logs & Streaks
// -------------------------------------------------------------

export function loadStudyLogs(userId?: string): DailyStudyLog[] {
  const key = getUserStorageKey('study_logs', userId);
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error('Failed to load study logs:', e);
  }
  return [];
}

export function saveStudyLogs(logs: DailyStudyLog[], userId?: string): void {
  const key = getUserStorageKey('study_logs', userId);
  try {
    localStorage.setItem(key, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save study logs:', e);
  }
}

export function logDailyStudyMinutes(minutes: number, tasksCount: number = 0, userId?: string): DailyStudyLog[] {
  const todayStr = new Date().toISOString().split('T')[0];
  const logs = loadStudyLogs(userId);
  const existing = logs.find((l) => l.date === todayStr);

  if (existing) {
    existing.minutesSpent += minutes;
    existing.tasksCompleted += tasksCount;
  } else {
    logs.push({
      date: todayStr,
      minutesSpent: minutes,
      tasksCompleted: tasksCount,
      quizzesCompleted: 0,
    });
  }
  saveStudyLogs(logs, userId);

  // Update user profile total & streak
  const user = loadUserProfile(userId);
  user.totalMinutesLearned += minutes;
  if (user.lastActiveDate !== todayStr) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (user.lastActiveDate === yesterdayStr) {
      user.currentStreak += 1;
    } else {
      user.currentStreak = 1;
    }
    user.longestStreak = Math.max(user.longestStreak, user.currentStreak);
    user.lastActiveDate = todayStr;
  }
  saveUserProfile(user, userId);
  return logs;
}

export function logStudyMinutes(minutes: number, userId?: string): void {
  if (minutes <= 0) return;
  const todayStr = new Date().toISOString().split('T')[0];
  const logs = loadStudyLogs(userId);
  const existing = logs.find((l) => l.date === todayStr);

  if (existing) {
    existing.minutesSpent += minutes;
  } else {
    logs.push({
      date: todayStr,
      minutesSpent: minutes,
      tasksCompleted: 0,
      quizzesCompleted: 0,
    });
  }
  saveStudyLogs(logs, userId);

  // Update user profile total & streak
  const user = loadUserProfile(userId);
  user.totalMinutesLearned += minutes;
  if (user.lastActiveDate !== todayStr) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (user.lastActiveDate === yesterdayStr) {
      user.currentStreak += 1;
    } else {
      user.currentStreak = 1;
    }
    user.longestStreak = Math.max(user.longestStreak, user.currentStreak);
    user.lastActiveDate = todayStr;
  }
  saveUserProfile(user, userId);
}

export function logTaskCompletion(isCompleted: boolean, userId?: string): void {
  const todayStr = new Date().toISOString().split('T')[0];
  const logs = loadStudyLogs(userId);
  const existing = logs.find((l) => l.date === todayStr);
  const delta = isCompleted ? 1 : -1;

  if (existing) {
    existing.tasksCompleted = Math.max(0, existing.tasksCompleted + delta);
  } else if (isCompleted) {
    logs.push({
      date: todayStr,
      minutesSpent: 15,
      tasksCompleted: 1,
      quizzesCompleted: 0,
    });
  }
  saveStudyLogs(logs, userId);
}

// -------------------------------------------------------------
// Per-User Quiz Submissions
// -------------------------------------------------------------

export function loadQuizSubmissions(userId?: string): QuizSubmission[] {
  const key = getUserStorageKey('quiz_submissions', userId);
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error('Failed to load quiz submissions:', e);
  }
  return [];
}

export function saveQuizSubmission(sub: QuizSubmission, userId?: string): void {
  const list = loadQuizSubmissions(userId);
  list.unshift(sub);
  const key = getUserStorageKey('quiz_submissions', userId);
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {
    console.error('Failed to save quiz submission:', e);
  }

  // Update today's study log
  const todayStr = new Date().toISOString().split('T')[0];
  const logs = loadStudyLogs(userId);
  const existing = logs.find((l) => l.date === todayStr);
  if (existing) {
    existing.quizzesCompleted += 1;
    existing.minutesSpent += 20;
  } else {
    logs.push({
      date: todayStr,
      minutesSpent: 20,
      tasksCompleted: 0,
      quizzesCompleted: 1,
    });
  }
  saveStudyLogs(logs, userId);
}

// -------------------------------------------------------------
// Per-User Certificates
// -------------------------------------------------------------

export function loadCertificates(userId?: string): CertificateData[] {
  const key = getUserStorageKey('certificates', userId);
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error('Failed to load certificates:', e);
  }
  return [];
}

export function saveCertificate(cert: CertificateData, userId?: string): void {
  const list = loadCertificates(userId);
  const existingIdx = list.findIndex((c) => c.certificateId === cert.certificateId);
  if (existingIdx >= 0) {
    list[existingIdx] = cert;
  } else {
    list.unshift(cert);
  }
  const key = getUserStorageKey('certificates', userId);
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {
    console.error('Failed to save certificate:', e);
  }
}

// -------------------------------------------------------------
// Smart Revision Detection
// -------------------------------------------------------------

export function detectRevisionNeeds(roadmap: Roadmap): {
  hasMissedTasks: boolean;
  missedTasks: { task: Task; stageTitle: string; weekNumber: number; dayNumber: number }[];
  isTodayRevisionDay: boolean;
  suggestedRevisionPlan: string;
} {
  const missedTasks: { task: Task; stageTitle: string; weekNumber: number; dayNumber: number }[] = [];
  let foundFirstIncompleteDay = false;
  let activeDayIsRevision = false;

  for (const stage of roadmap.stages || []) {
    for (const week of stage.weeks || []) {
      for (const day of week.days || []) {
        const incomplete = (day.tasks || []).filter((t) => !t.completed);

        if (!foundFirstIncompleteDay) {
          if (incomplete.length > 0) {
            foundFirstIncompleteDay = true;
            if (day.isRevisionDay) {
              activeDayIsRevision = true;
            }
            incomplete.forEach((task) => {
              missedTasks.push({
                task,
                stageTitle: stage.title,
                weekNumber: week.weekNumber,
                dayNumber: day.dayNumber,
              });
            });
          }
        }
      }
    }
  }

  const hasMissedTasks = missedTasks.length > 0;
  const isTodayRevisionDay = activeDayIsRevision || (hasMissedTasks && missedTasks.length >= 2);

  let suggestedRevisionPlan = 'You are on track! No pending items needing urgent consolidation.';
  if (hasMissedTasks) {
    suggestedRevisionPlan = `We identified ${missedTasks.length} pending task(s). Today will prioritize consolidation and mastery of these topics before introducing heavy new concepts.`;
  }

  return {
    hasMissedTasks,
    missedTasks,
    isTodayRevisionDay,
    suggestedRevisionPlan,
  };
}

// -------------------------------------------------------------
// Progress Calculator
// -------------------------------------------------------------

export function calculateRoadmapProgress(roadmap: Roadmap): {
  totalTasks: number;
  completedTasks: number;
  percentage: number;
  totalEstimatedMinutes: number;
  currentStageIndex: number;
  currentStage: Roadmap['stages'][0] | null;
  activeTask: Task | null;
} {
  let totalTasks = 0;
  let completedTasks = 0;
  let totalEstimatedMinutes = 0;
  let activeTask: Task | null = null;
  let currentStageIndex = 0;

  (roadmap.stages || []).forEach((stage, sIdx) => {
    let stageHasIncomplete = false;
    (stage.weeks || []).forEach((week) => {
      (week.days || []).forEach((day) => {
        (day.tasks || []).forEach((task) => {
          totalTasks++;
          totalEstimatedMinutes += task.estimatedMinutes;
          if (task.completed) {
            completedTasks++;
          } else {
            stageHasIncomplete = true;
            if (!activeTask) {
              activeTask = task;
            }
          }
        });
      });
    });
    if (!stageHasIncomplete && completedTasks > 0) {
      currentStageIndex = Math.min(sIdx + 1, roadmap.stages.length - 1);
    }
  });

  const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const currentStage = (roadmap.stages || [])[currentStageIndex] || (roadmap.stages || [])[0] || null;

  return {
    totalTasks,
    completedTasks,
    percentage,
    totalEstimatedMinutes,
    currentStageIndex,
    currentStage,
    activeTask,
  };
}

// -------------------------------------------------------------
// Day Unlocking & Timeline Lock State
// -------------------------------------------------------------

export function getRoadmapUnlockedDays(roadmapId: string): number[] {
  try {
    const raw = localStorage.getItem(`cognipath_unlocked_days_${roadmapId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to get unlocked days:', e);
  }
  // Day 0 (Day 1) is always unlocked by default
  return [0];
}

export function unlockRoadmapDay(roadmapId: string, dayIndex: number): void {
  try {
    const current = getRoadmapUnlockedDays(roadmapId);
    if (!current.includes(dayIndex)) {
      const updated = [...current, dayIndex];
      localStorage.setItem(`cognipath_unlocked_days_${roadmapId}`, JSON.stringify(updated));
    }
  } catch (e) {
    console.error('Failed to save unlocked day:', e);
  }
}

export function resetRoadmapUnlockedDays(roadmapId: string): void {
  try {
    localStorage.removeItem(`cognipath_unlocked_days_${roadmapId}`);
  } catch (e) {}
}

// -------------------------------------------------------------
// SubTasks & Micro-steps Management
// -------------------------------------------------------------

export function ensureTaskSubTasks(task: Task): Task {
  const isGeneric = (stList?: SubTask[]) => {
    if (!stList || stList.length === 0) return true;
    return stList.some(
      (st) =>
        st.title.includes('Hands-on implementation & code/exercise walkthrough') ||
        st.title.includes('Edge-case review, key takeaways self-test') ||
        st.title.includes('Edge-case review, self-test & key takeaways consolidation') ||
        st.title.startsWith('Step 1: Core concepts & fundamentals of')
    );
  };

  // If subtasks exist and are already customized, keep them
  if (task.subTasks && task.subTasks.length > 0 && !isGeneric(task.subTasks)) {
    return task;
  }

  const title = (task.title || '').trim();
  const mins = Math.max(10, Math.round((task.estimatedMinutes || 45) / 3));
  const takeaways = (task.keyTakeaways || []).map((t) => t.trim()).filter(Boolean);

  // Derive unique, topic-specific subtasks using takeaways or description
  const cleanTitle = title.length > 40 ? title.slice(0, 38) + '...' : title;

  const step1Title = takeaways[0]
    ? `Concept Mastery: ${takeaways[0]}`
    : `Understand core principles & mental model of ${cleanTitle}`;

  const step2Title = takeaways[1]
    ? `Hands-On Lab: ${takeaways[1]}`
    : task.description
    ? `Practical Exercise: ${task.description.length > 55 ? task.description.slice(0, 52) + '...' : task.description}`
    : `Write and implement code solution for ${cleanTitle}`;

  const step3Title = takeaways[2]
    ? `Edge Cases & Testing: ${takeaways[2]}`
    : `Test edge cases, fix bugs & self-check key takeaways for ${cleanTitle}`;

  const existingCompleted = (idx: number) => {
    return task.subTasks?.[idx]?.completed ?? task.completed ?? false;
  };

  const subTasks: SubTask[] = [
    {
      id: `${task.id}_st_1`,
      title: `Step 1: ${step1Title}`,
      completed: existingCompleted(0),
      estimatedMinutes: mins,
    },
    {
      id: `${task.id}_st_2`,
      title: `Step 2: ${step2Title}`,
      completed: existingCompleted(1),
      estimatedMinutes: mins,
    },
    {
      id: `${task.id}_st_3`,
      title: `Step 3: ${step3Title}`,
      completed: existingCompleted(2),
      estimatedMinutes: mins,
    },
  ];

  return {
    ...task,
    subTasks,
  };
}

export function enrichRoadmapWithSubTasks(roadmap: Roadmap): Roadmap {
  return {
    ...roadmap,
    stages: (roadmap.stages || []).map((stage) => ({
      ...stage,
      weeks: (stage.weeks || []).map((week) => ({
        ...week,
        days: (week.days || []).map((day) => ({
          ...day,
          tasks: (day.tasks || []).map((task) => ensureTaskSubTasks(task)),
        })),
      })),
    })),
  };
}

// -------------------------------------------------------------
// Account & Authentication Management
// -------------------------------------------------------------

export function getRegisteredAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const nonDemo = parsed.filter(
          (a) => a.userId !== 'alex_learner' && a.userId !== 'sarah_dev' && a.userId !== 'user-demo-1'
        );
        return nonDemo;
      }
    }
  } catch (e) {
    console.error('Failed to get registered accounts:', e);
  }
  return [];
}

export function saveRegisteredAccounts(accounts: UserAccount[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  } catch (e) {
    console.error('Failed to save accounts:', e);
  }
}

export function resetAuthUserPassword(
  identifier: string,
  newPassword: string
): { success: boolean; message?: string } {
  const cleanId = identifier.trim().toLowerCase();
  const cleanPass = newPassword.trim();

  if (!cleanPass || cleanPass.length < 4) {
    return { success: false, message: 'Password must be at least 4 characters.' };
  }

  const accounts = getRegisteredAccounts();
  const accountIndex = accounts.findIndex(
    (a) => a.userId.toLowerCase() === cleanId || a.email.toLowerCase() === cleanId
  );

  if (accountIndex === -1) {
    return { success: false, message: 'Account not found. Please register or verify the email.' };
  }

  accounts[accountIndex].password = cleanPass;
  saveRegisteredAccounts(accounts);

  const session = getStoredAuthSession();
  if (session && (session.userId.toLowerCase() === cleanId || session.email.toLowerCase() === cleanId)) {
    session.password = cleanPass;
    setStoredAuthSession(session);
  }

  return { success: true, message: 'Password reset successfully. You can now log in with your new password.' };
}

export function updateAccountPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): { success: boolean; message?: string } {
  const cleanId = userId.trim().toLowerCase();
  const cleanCur = currentPassword.trim();
  const cleanNew = newPassword.trim();

  if (!cleanNew || cleanNew.length < 4) {
    return { success: false, message: 'New password must be at least 4 characters.' };
  }

  const accounts = getRegisteredAccounts();
  const account = accounts.find((a) => a.userId.toLowerCase() === cleanId || a.email.toLowerCase() === cleanId);

  if (!account) {
    return { success: false, message: 'Account not found.' };
  }

  if (account.password && account.password !== cleanCur) {
    return { success: false, message: 'Current password does not match.' };
  }

  account.password = cleanNew;
  saveRegisteredAccounts(accounts);

  const session = getStoredAuthSession();
  if (session && (session.userId.toLowerCase() === cleanId || session.email.toLowerCase() === cleanId)) {
    session.password = cleanNew;
    setStoredAuthSession(session);
  }

  return { success: true, message: 'Password updated successfully.' };
}

export function registerNewAccount(accountData: {
  userId: string;
  email: string;
  name?: string;
  password?: string;
  dailyGoalMinutes?: number;
}): { success: boolean; account?: UserAccount; error?: string } {
  const cleanUserId = accountData.userId.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
  const cleanEmail = accountData.email.trim().toLowerCase();

  if (!cleanUserId || cleanUserId.length < 3) {
    return { success: false, error: 'User ID must be at least 3 characters (letters, numbers, underscores).' };
  }

  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, error: 'Please provide a valid email address.' };
  }

  if (!accountData.password || accountData.password.length < 4) {
    return { success: false, error: 'Password must be at least 4 characters.' };
  }

  const existingAccounts = getRegisteredAccounts();

  if (existingAccounts.some((a) => a.userId.toLowerCase() === cleanUserId)) {
    return { success: false, error: `User ID "${cleanUserId}" is already taken. Please choose another.` };
  }

  if (existingAccounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
    return { success: false, error: `An account with email "${cleanEmail}" already exists. Please sign in.` };
  }

  const newAccount: UserAccount = {
    userId: cleanUserId,
    name: accountData.name?.trim() || cleanUserId,
    email: cleanEmail,
    password: accountData.password,
    avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanUserId}`,
    createdAt: new Date().toISOString(),
    dailyGoalMinutes: accountData.dailyGoalMinutes || 45,
  };

  existingAccounts.push(newAccount);
  saveRegisteredAccounts(existingAccounts);

  setStoredAuthSession(newAccount);

  // Initialize fresh user profile for this user
  const newProfile: UserProfile = {
    id: newAccount.userId,
    name: newAccount.name,
    email: newAccount.email,
    avatar: newAccount.avatar,
    currentStreak: 1,
    longestStreak: 1,
    lastActiveDate: new Date().toISOString().split('T')[0],
    dailyGoalMinutes: newAccount.dailyGoalMinutes || 45,
    totalMinutesLearned: 0,
    theme: 'light',
    notificationsEnabled: true,
  };
  saveUserProfile(newProfile, newAccount.userId);

  return { success: true, account: newAccount };
}

export function loginUserAccount(
  identifier: string,
  password?: string
): { success: boolean; account?: UserAccount; error?: string } {
  const cleanId = identifier.trim().toLowerCase();
  const cleanPass = (password || '').trim();

  if (!cleanId) {
    return { success: false, error: 'Please enter your User ID or Email.' };
  }

  const accounts = getRegisteredAccounts();
  const account = accounts.find(
    (a) => a.userId.toLowerCase() === cleanId || a.email.toLowerCase() === cleanId
  );

  if (!account) {
    return {
      success: false,
      error: `Account with User ID or Email "${identifier}" not found. Please verify your credentials or create a new account.`,
    };
  }

  if (account.password && cleanPass && account.password !== cleanPass) {
    return { success: false, error: 'Incorrect password. Please try again.' };
  }

  setStoredAuthSession(account);

  // Load / sync profile
  const profile = loadUserProfile(account.userId);
  profile.name = account.name || profile.name;
  profile.email = account.email || profile.email;
  saveUserProfile(profile, account.userId);

  return { success: true, account };
}

export function getStoredAuthSession(): UserAccount | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.userId) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to get auth session:', e);
  }
  return null;
}

export function setStoredAuthSession(account: UserAccount | null): void {
  try {
    if (account) {
      localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(account));
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    }
  } catch (e) {
    console.error('Failed to set auth session:', e);
  }
}

export function logoutAccount(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  } catch (e) {
    console.error('Failed to logout:', e);
  }
}

export function loginWithGoogle(googleData: {
  email: string;
  name: string;
  avatar?: string;
}): { success: boolean; account: UserAccount; profile: UserProfile } {
  const email = (googleData.email || '').trim().toLowerCase();
  const name = (googleData.name || '').trim() || email.split('@')[0] || 'Google User';
  const userId = email ? email.replace(/[^a-z0-9_.-]/g, '_') : `google_user_${Date.now()}`;
  const avatar =
    googleData.avatar ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=4f46e5`;

  const accounts = getRegisteredAccounts();
  let account = accounts.find((a) => a.email.toLowerCase() === email || a.userId === userId);

  if (!account) {
    account = {
      userId,
      email: email || `${userId}@gmail.com`,
      name,
      avatar,
      createdAt: new Date().toISOString(),
      dailyGoalMinutes: 45,
      role: 'user',
    };
    accounts.push(account);
    saveRegisteredAccounts(accounts);
  } else {
    account.name = name;
    account.avatar = avatar;
    saveRegisteredAccounts(accounts);
  }

  setStoredAuthSession(account);

  const profile = loadUserProfile(userId);
  profile.name = name;
  profile.email = account.email;
  profile.avatar = avatar;
  saveUserProfile(profile, userId);

  return { success: true, account, profile };
}

// -------------------------------------------------------------
// Admin Security & Access Control
// -------------------------------------------------------------

export const DEFAULT_ADMIN_PASSKEY = 'admin123';
export const ADMIN_PASSKEY_STORAGE_KEY = 'cognipath_admin_passkey_v1';
export const ADMIN_SESSION_STORAGE_KEY = 'cognipath_admin_unlocked_session_v1';

export function getAdminPasscode(): string {
  try {
    const saved = localStorage.getItem(ADMIN_PASSKEY_STORAGE_KEY);
    if (saved && saved.trim()) {
      return saved.trim();
    }
    return DEFAULT_ADMIN_PASSKEY;
  } catch (e) {
    return DEFAULT_ADMIN_PASSKEY;
  }
}

export function setAdminPasscode(newCode: string): { success: boolean; message?: string } {
  const clean = newCode.trim();
  if (!clean || clean.length < 4) {
    return { success: false, message: 'Admin passcode must be at least 4 characters.' };
  }
  try {
    localStorage.setItem(ADMIN_PASSKEY_STORAGE_KEY, clean);
    // Clear any cached session so new passkey must be used
    sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    return { success: true, message: 'Admin passcode updated. Old passkey has been replaced.' };
  } catch (e) {
    return { success: false, message: 'Failed to save admin passcode.' };
  }
}

export function resetAdminPasscodeToDefault(): { success: boolean; message?: string } {
  try {
    localStorage.setItem(ADMIN_PASSKEY_STORAGE_KEY, DEFAULT_ADMIN_PASSKEY);
    sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    return { success: true, message: `Passcode reset to default: "${DEFAULT_ADMIN_PASSKEY}".` };
  } catch (e) {
    return { success: false, message: 'Failed to reset passcode.' };
  }
}

export function hasCustomAdminPasscode(): boolean {
  try {
    const saved = localStorage.getItem(ADMIN_PASSKEY_STORAGE_KEY);
    return !!(saved && saved.trim() && saved.trim() !== DEFAULT_ADMIN_PASSKEY);
  } catch (e) {
    return false;
  }
}

export function verifyAdminPasscode(inputCode: string): boolean {
  const current = getAdminPasscode().trim();
  const input = inputCode.trim();
  // Strictly check against the current active passkey only
  return input === current;
}

export function isUserAdmin(userOrIdentifier?: UserProfile | UserAccount | string | null): boolean {
  if (!userOrIdentifier) {
    // Check if current session has admin unlock
    try {
      if (sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY) === 'true') {
        return true;
      }
    } catch (e) {}
    return false;
  }

  if (typeof userOrIdentifier === 'string') {
    const clean = userOrIdentifier.toLowerCase().trim();
    if (clean === 'admin' || clean === 'rd7488697@gmail.com' || clean.startsWith('admin@')) {
      return true;
    }
    const accounts = getRegisteredAccounts();
    const acc = accounts.find((a) => a.userId.toLowerCase() === clean || a.email.toLowerCase() === clean);
    return !!(acc?.role === 'admin' || acc?.isAdmin);
  }

  const uid = (userOrIdentifier as any).id || (userOrIdentifier as any).userId || '';
  const email = (userOrIdentifier as any).email || '';
  const role = (userOrIdentifier as any).role;
  const isAdmin = (userOrIdentifier as any).isAdmin;

  if (
    uid.toLowerCase() === 'admin' ||
    email.toLowerCase() === 'rd7488697@gmail.com' ||
    email.toLowerCase().startsWith('admin@') ||
    role === 'admin' ||
    isAdmin === true
  ) {
    return true;
  }

  return false;
}

export function setAccountAdminRole(userId: string, makeAdmin: boolean): boolean {
  const cleanId = userId.trim().toLowerCase();
  const accounts = getRegisteredAccounts();
  const acc = accounts.find((a) => a.userId.toLowerCase() === cleanId);
  if (!acc) return false;

  acc.role = makeAdmin ? 'admin' : 'user';
  acc.isAdmin = makeAdmin;
  saveRegisteredAccounts(accounts);

  const profile = loadUserProfile(cleanId);
  profile.role = makeAdmin ? 'admin' : 'user';
  profile.isAdmin = makeAdmin;
  saveUserProfile(profile, cleanId);

  return true;
}

// -------------------------------------------------------------
// All Profiles Directory & Account Management
// -------------------------------------------------------------

export interface ProfileSummary {
  userId: string;
  name: string;
  email: string;
  avatar: string;
  createdAt: string;
  currentStreak: number;
  longestStreak: number;
  dailyGoalMinutes: number;
  totalMinutesLearned: number;
  roadmapsCount: number;
  roadmaps: { id: string; topic: string }[];
  isGuest?: boolean;
  hasPassword?: boolean;
  role?: 'admin' | 'user';
  isAdmin?: boolean;
}

export function getAllRegisteredProfilesSummary(): ProfileSummary[] {
  const accounts = getRegisteredAccounts();
  const list: ProfileSummary[] = [];

  for (const acc of accounts) {
    const profile = loadUserProfile(acc.userId);
    const userRoadmaps = loadRoadmaps(acc.userId);
    const adminFlag = isUserAdmin(acc) || isUserAdmin(profile);
    list.push({
      userId: acc.userId,
      name: acc.name || profile.name || acc.userId,
      email: acc.email || profile.email || '',
      avatar: acc.avatar || profile.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${acc.userId}`,
      createdAt: acc.createdAt || profile.lastActiveDate || 'Active',
      currentStreak: profile.currentStreak || 1,
      longestStreak: profile.longestStreak || 1,
      dailyGoalMinutes: acc.dailyGoalMinutes || profile.dailyGoalMinutes || 45,
      totalMinutesLearned: profile.totalMinutesLearned || 0,
      roadmapsCount: userRoadmaps.length,
      roadmaps: userRoadmaps.map((r) => ({ id: r.id, topic: r.topic })),
      hasPassword: !!acc.password,
      role: adminFlag ? 'admin' : 'user',
      isAdmin: adminFlag,
    });
  }

  // Include Guest Profile
  const guestProfile = loadUserProfile('guest');
  const guestRoadmaps = loadRoadmaps('guest');
  list.push({
    userId: 'guest',
    name: 'Guest Learner',
    email: 'guest@cognipath.local',
    avatar: guestProfile.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=guest',
    createdAt: 'Default Session',
    currentStreak: guestProfile.currentStreak || 1,
    longestStreak: guestProfile.longestStreak || 1,
    dailyGoalMinutes: guestProfile.dailyGoalMinutes || 45,
    totalMinutesLearned: guestProfile.totalMinutesLearned || 0,
    roadmapsCount: guestRoadmaps.length,
    roadmaps: guestRoadmaps.map((r) => ({ id: r.id, topic: r.topic })),
    isGuest: true,
    hasPassword: false,
    role: 'user',
    isAdmin: false,
  });

  return list;
}

export function deleteUserProfileAccount(userId: string): { success: boolean; message?: string } {
  const cleanId = userId.trim().toLowerCase();
  if (cleanId === 'guest') {
    return { success: false, message: 'Cannot delete the guest session.' };
  }

  const accounts = getRegisteredAccounts();
  const updated = accounts.filter((a) => a.userId.toLowerCase() !== cleanId);
  saveRegisteredAccounts(updated);

  // Clean user-specific local storage keys
  try {
    const keysToRemove = [
      `cognipath_${cleanId}_roadmaps`,
      `cognipath_${cleanId}_user_profile`,
      `cognipath_${cleanId}_study_logs`,
      `cognipath_${cleanId}_quiz_submissions`,
      `cognipath_${cleanId}_certificates`,
      `cognipath_${cleanId}_active_roadmap_id`,
    ];
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch (e) {
    console.error('Failed to clean user storage:', e);
  }

  return { success: true, message: `Account @${cleanId} deleted successfully.` };
}

// -------------------------------------------------------------
// Email OTP Verification System (Sign In & Reset Password)
// -------------------------------------------------------------

export interface EmailVerificationRecord {
  email: string;
  code: string;
  purpose: 'signin' | 'reset';
  expiresAt: number;
  createdAt: number;
}

const OTP_STORAGE_KEY = 'cognipath_email_otps_v1';

export function getStoredVerificationCodes(): Record<string, EmailVerificationRecord> {
  try {
    const raw = localStorage.getItem(OTP_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse OTP storage:', e);
  }
  return {};
}

export function saveVerificationCodes(codes: Record<string, EmailVerificationRecord>): void {
  try {
    localStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(codes));
  } catch (e) {
    console.error('Failed to save OTP storage:', e);
  }
}

export async function generateAndSendEmailCode(
  email: string,
  purpose: 'signin' | 'reset' = 'signin'
): Promise<{ success: boolean; code?: string; expiresAt?: number; message?: string; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  // Generate 6-digit verification code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes expiry

  // Save to client storage
  const allCodes = getStoredVerificationCodes();
  const storageKey = `${cleanEmail}_${purpose}`;
  allCodes[storageKey] = {
    email: cleanEmail,
    code,
    purpose,
    expiresAt,
    createdAt: Date.now(),
  };
  saveVerificationCodes(allCodes);

  // Call server route to simulate or dispatch backend notification
  try {
    fetch('/api/auth/send-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, purpose }),
    }).catch(() => {});
  } catch (e) {
    // Ignore offline/fallback issues
  }

  return {
    success: true,
    code,
    expiresAt,
    message: `A 6-digit login code has been sent to ${cleanEmail}`,
  };
}

export function verifySignInWithCode(
  email: string,
  code: string
): { success: boolean; account?: UserAccount; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.trim();

  if (!cleanEmail || !cleanCode) {
    return { success: false, error: 'Please provide both your email and the 6-digit verification code.' };
  }

  const allCodes = getStoredVerificationCodes();
  const storageKey = `${cleanEmail}_signin`;
  const record = allCodes[storageKey];

  if (!record || record.code !== cleanCode) {
    // Also allow generic fallback in dev if needed
    return { success: false, error: 'Invalid or expired verification code. Please check your email or request a new code.' };
  }

  if (Date.now() > record.expiresAt) {
    return { success: false, error: 'Verification code has expired. Please request a new one.' };
  }

  // Find existing account or create new one passwordlessly
  const accounts = getRegisteredAccounts();
  let account = accounts.find((a) => a.email.toLowerCase() === cleanEmail);

  if (!account) {
    const generatedUserId = cleanEmail.split('@')[0].replace(/[^a-z0-9_]/gi, '').toLowerCase() || `learner_${Math.floor(1000 + Math.random() * 9000)}`;
    account = {
      userId: generatedUserId,
      name: cleanEmail.split('@')[0],
      email: cleanEmail,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${generatedUserId}`,
      createdAt: new Date().toISOString(),
      dailyGoalMinutes: 45,
    };
    accounts.push(account);
    saveRegisteredAccounts(accounts);
  }

  // Set session
  setStoredAuthSession(account);

  // Sync profile
  const profile = loadUserProfile(account.userId);
  profile.name = account.name || profile.name;
  profile.email = account.email || profile.email;
  saveUserProfile(profile, account.userId);

  // Consume used OTP code
  delete allCodes[storageKey];
  saveVerificationCodes(allCodes);

  return { success: true, account };
}

export function verifyAndResetPasswordWithCode(
  identifierOrEmail: string,
  code: string,
  newPassword: string
): { success: boolean; account?: UserAccount; error?: string; message?: string } {
  const cleanId = identifierOrEmail.trim().toLowerCase();
  const cleanCode = code.trim();
  const cleanPass = newPassword.trim();

  if (!cleanId || !cleanCode) {
    return { success: false, error: 'Please enter your email/ID and the 6-digit verification code.' };
  }

  if (!cleanPass || cleanPass.length < 4) {
    return { success: false, error: 'New password must be at least 4 characters.' };
  }

  const accounts = getRegisteredAccounts();
  const account = accounts.find(
    (a) => a.userId.toLowerCase() === cleanId || a.email.toLowerCase() === cleanId
  );

  if (!account) {
    return { success: false, error: 'No account found with this email or User ID.' };
  }

  const allCodes = getStoredVerificationCodes();
  const storageKey = `${account.email.toLowerCase()}_reset`;
  const record = allCodes[storageKey] || allCodes[`${cleanId}_reset`];

  if (!record || record.code !== cleanCode) {
    return { success: false, error: 'Invalid or expired verification code. Please check your email or request a new code.' };
  }

  if (Date.now() > record.expiresAt) {
    return { success: false, error: 'Verification code has expired. Please request a new code.' };
  }

  // Update password
  account.password = cleanPass;
  saveRegisteredAccounts(accounts);

  // Auto sign in user
  setStoredAuthSession(account);

  // Consume code
  delete allCodes[storageKey];
  saveVerificationCodes(allCodes);

  return {
    success: true,
    account,
    message: 'Password reset successfully! You are now logged in.',
  };
}

// -------------------------------------------------------------
// Roadmap Task & Subtask Toggles
// -------------------------------------------------------------

export function toggleTaskInRoadmap(roadmap: Roadmap, taskId: string, completed: boolean): Roadmap {
  const newStages = (roadmap.stages || []).map((stg) => {
    const newWeeks = (stg.weeks || []).map((wk) => {
      const newDays = (wk.days || []).map((dy) => {
        const newTasks = (dy.tasks || []).map((tsk) => {
          if (tsk.id === taskId) {
            const updatedSubTasks = (tsk.subTasks || []).map((st) => ({
              ...st,
              completed,
            }));
            return {
              ...tsk,
              completed,
              completedAt: completed ? new Date().toISOString() : undefined,
              subTasks: updatedSubTasks,
            };
          }
          return tsk;
        });
        const isDayAllDone = newTasks.length > 0 && newTasks.every((t) => t.completed);
        return { ...dy, tasks: newTasks, isCompleted: isDayAllDone };
      });
      return { ...wk, days: newDays };
    });
    return { ...stg, weeks: newWeeks };
  });

  return {
    ...roadmap,
    stages: newStages,
    updatedAt: new Date().toISOString(),
  };
}

export function toggleSubTaskInRoadmap(
  roadmap: Roadmap,
  taskId: string,
  subTaskId: string,
  completed: boolean
): Roadmap {
  const newStages = (roadmap.stages || []).map((stg) => {
    const newWeeks = (stg.weeks || []).map((wk) => {
      const newDays = (wk.days || []).map((dy) => {
        const newTasks = (dy.tasks || []).map((tsk) => {
          if (tsk.id === taskId) {
            const enrichedTask = ensureTaskSubTasks(tsk);
            const currentSubTasks = enrichedTask.subTasks || [];
            const updatedSubTasks = currentSubTasks.map((st) =>
              st.id === subTaskId ? { ...st, completed } : st
            );
            const allSubTasksDone =
              updatedSubTasks.length > 0 && updatedSubTasks.every((st) => st.completed);
            return {
              ...tsk,
              completed: allSubTasksDone,
              completedAt: allSubTasksDone ? new Date().toISOString() : undefined,
              subTasks: updatedSubTasks,
            };
          }
          return tsk;
        });
        const isDayAllDone = newTasks.length > 0 && newTasks.every((t) => t.completed);
        return { ...dy, tasks: newTasks, isCompleted: isDayAllDone };
      });
      return { ...wk, days: newDays };
    });
    return { ...stg, weeks: newWeeks };
  });

  return {
    ...roadmap,
    stages: newStages,
    updatedAt: new Date().toISOString(),
  };
}
