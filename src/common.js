import {
  clearCurrentUser,
  getCurrentUser,
  getThemePreference,
  getUserWorkouts,
  setThemePreference,
} from './storage.js';

const GOAL_TIPS = {
  'lose weight': [
    'Focus on consistency over intensity. The routine matters most.',
    'A short workout done today beats a perfect workout postponed.',
    'Daily movement plus patience creates sustainable fat loss.',
    'Keep meals simple and workouts repeatable so your habits stick.',
  ],
  'gain muscle': [
    'Progressive overload works best when paired with recovery and patience.',
    'Keep showing up to your main lifts. Strength and muscle follow repetition.',
    'Aim for solid effort, good form, and enough food to support growth.',
    'Do the basics well for a long time. That is how muscle is built.',
  ],
  'feel more confident': [
    'Confidence grows when you keep promises to yourself.',
    'Every session is proof that you are becoming more capable.',
    'You do not need perfection to feel proud. You need consistency.',
    'Small wins in training carry into the rest of your life.',
  ],
  'build consistency': [
    'Make your workout small enough to start and easy enough to repeat.',
    'Your routine becomes real when you protect it on ordinary days.',
    'Momentum comes from simple actions done again and again.',
    'Do not chase motivation. Build the habit so motivation matters less.',
  ],
  'improve endurance': [
    'Endurance improves when you show up steadily, not just occasionally.',
    'A stronger aerobic base is built through repetition and pacing.',
    'Do not rush the process. Fitness compounds with time.',
    'Train your lungs and legs by staying patient and consistent.',
  ],
  'get stronger': [
    'Strength grows when technique, effort, and recovery line up.',
    'Keep the form honest and let the numbers rise over time.',
    'Strong bodies are built with focused work and enough rest.',
    'Measure progress by repeated effort, not just one big day.',
  ],
  default: [
    'The best plan is the one you can keep doing next week.',
    'You are building your future self one session at a time.',
    'Consistency changes more than intensity ever can on its own.',
    'Keep the next step simple and keep going.',
  ],
};

export function formatReadableDate(dateString) {
  if (!dateString) return '—';
  return new Date(`${dateString}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function normalizeGoal(goal = '') {
  return goal.trim().toLowerCase();
}

export function getDailyTip(goal) {
  const normalizedGoal = normalizeGoal(goal);
  const matchingKey = Object.keys(GOAL_TIPS).find((key) => normalizedGoal.includes(key));
  const tips = GOAL_TIPS[matchingKey] || GOAL_TIPS.default;
  const dayNumber = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return tips[dayNumber % tips.length];
}

export function applyTheme(theme = getThemePreference()) {
  document.body.dataset.theme = theme;
}

export function attachGuestThemeToggle() {
  applyTheme();
  const button = document.getElementById('guest-theme-toggle');
  button?.addEventListener('click', () => {
    const nextTheme = document.body.dataset.theme === 'light' ? 'dark' : 'light';
    setThemePreference(nextTheme);
    applyTheme(nextTheme);
  });
}

export function requireAuth() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = './index.html';
    throw new Error('Authentication required');
  }
  applyTheme();
  return currentUser;
}

export function computeStreaks(workouts) {
  if (!workouts.length) {
    return { currentStreak: 0, bestStreak: 0, uniqueDates: [] };
  }

  const uniqueDates = [...new Set(workouts.map((workout) => workout.date))].sort();
  let bestStreak = 1;
  let runningBest = 1;

  for (let i = 1; i < uniqueDates.length; i += 1) {
    const previous = new Date(`${uniqueDates[i - 1]}T00:00:00`);
    const current = new Date(`${uniqueDates[i]}T00:00:00`);
    const diffDays = Math.round((current - previous) / 86400000);

    if (diffDays === 1) {
      runningBest += 1;
      bestStreak = Math.max(bestStreak, runningBest);
    } else {
      runningBest = 1;
    }
  }

  let currentStreak = 1;
  const lastDate = new Date(`${uniqueDates[uniqueDates.length - 1]}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysSinceLast = Math.round((today - lastDate) / 86400000);

  if (daysSinceLast > 1) {
    currentStreak = 0;
  } else {
    for (let i = uniqueDates.length - 1; i > 0; i -= 1) {
      const current = new Date(`${uniqueDates[i]}T00:00:00`);
      const previous = new Date(`${uniqueDates[i - 1]}T00:00:00`);
      const diffDays = Math.round((current - previous) / 86400000);
      if (diffDays === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return { currentStreak, bestStreak, uniqueDates };
}

export function renderNavbar(activePage) {
  applyTheme();
  const headerTarget = document.getElementById('site-header');
  const currentUser = getCurrentUser();

  if (!headerTarget || !currentUser) return;

  const userLabel = currentUser.name || currentUser.email;

  headerTarget.innerHTML = `
    <header class="site-header">
      <div class="nav-shell">
        <a href="./mission.html" class="brand-mark">TrackRep</a>
        <button class="nav-toggle" id="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
          Menu
        </button>
        <nav class="site-nav" id="site-nav">
          <a class="${activePage === 'mission' ? 'active' : ''}" href="./mission.html">Home</a>
          <a class="${activePage === 'dashboard' ? 'active' : ''}" href="./dashboard.html">Dashboard</a>
          <a class="${activePage === 'profile' ? 'active' : ''}" href="./profile.html">Profile</a>
          <button class="ghost-btn small-btn" id="theme-toggle" type="button">Theme</button>
          <button class="logout-btn small-btn" id="logout-btn" type="button">Logout</button>
        </nav>
        <div class="nav-user-chip">${userLabel}</div>
      </div>
    </header>
  `;

  const navToggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('site-nav');

  navToggle?.addEventListener('click', () => {
    const expanded = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(expanded));
  });

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const nextTheme = document.body.dataset.theme === 'light' ? 'dark' : 'light';
    setThemePreference(nextTheme);
    applyTheme(nextTheme);
    showToast(`Switched to ${nextTheme} mode.`, 'info');
  });

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    clearCurrentUser();
    window.location.href = './index.html';
  });
}

export function getQuickSummary(user) {
  const workouts = getUserWorkouts(user.email);
  const { currentStreak } = computeStreaks(workouts);
  return {
    workouts,
    currentStreak,
    workoutCount: workouts.length,
  };
}

export function showToast(message, tone = 'success') {
  if (!message || typeof document === 'undefined') return;

  let container = document.getElementById('toast-region');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-region';
    container.className = 'toast-region';
    container.setAttribute('aria-live', 'polite');
    container.setAttribute('aria-atomic', 'true');
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${tone}`;
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));

  window.setTimeout(() => {
    toast.classList.remove('show');
    window.setTimeout(() => toast.remove(), 220);
  }, 2200);
}

export function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function getInitials(name = '', email = '') {
  if (name.trim()) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  }
  return email.slice(0, 2).toUpperCase();
}
