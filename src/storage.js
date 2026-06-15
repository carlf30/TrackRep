const USERS_KEY = 'trackrep_users';
const CURRENT_USER_KEY = 'trackrep_currentUser';
const GLOBAL_THEME_KEY = 'trackrep_theme';

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getCurrentUser() {
  return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
}

export function setCurrentUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

export function clearCurrentUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

export function updateUser(email, updater) {
  const users = getUsers();
  const index = users.findIndex((user) => user.email === email);
  if (index === -1) return null;

  const nextUser = updater({ ...users[index] });
  users[index] = nextUser;
  saveUsers(users);

  const currentUser = getCurrentUser();
  if (currentUser?.email === email) {
    setCurrentUser(nextUser);
  }

  return nextUser;
}

function userScopedKey(type, email) {
  return `trackrep_${type}_${email}`;
}

export function getUserWorkouts(email) {
  return JSON.parse(localStorage.getItem(userScopedKey('workouts', email))) || [];
}

export function saveUserWorkouts(email, workouts) {
  localStorage.setItem(userScopedKey('workouts', email), JSON.stringify(workouts));
}

export function getUserWeights(email) {
  return JSON.parse(localStorage.getItem(userScopedKey('weights', email))) || [];
}

export function saveUserWeights(email, entries) {
  localStorage.setItem(userScopedKey('weights', email), JSON.stringify(entries));
}

export function getThemePreference() {
  const currentUser = getCurrentUser();
  return currentUser?.themePreference || localStorage.getItem(GLOBAL_THEME_KEY) || 'dark';
}

export function setThemePreference(theme) {
  localStorage.setItem(GLOBAL_THEME_KEY, theme);
  const currentUser = getCurrentUser();

  if (currentUser?.email) {
    updateUser(currentUser.email, (user) => ({
      ...user,
      themePreference: theme,
    }));
  }
}
