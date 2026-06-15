import {
  computeStreaks,
  formatReadableDate,
  getInitials,
  renderNavbar,
  requireAuth,
  showToast,
} from './common.js';
import { getUserWeights, getUserWorkouts, updateUser } from './storage.js';

const currentUser = requireAuth();
renderNavbar('profile');

const profileTitle = document.getElementById('profile-title');
const profileForm = document.getElementById('profile-form');
const profileMessage = document.getElementById('profile-message');
const profileStats = document.getElementById('profile-stats');
const profileAvatar = document.getElementById('profile-avatar');
const profileSubcopy = document.getElementById('profile-subcopy');

const PRESET_GOALS = [
  'Lose Weight',
  'Gain Muscle',
  'Feel More Confident',
  'Build Consistency',
  'Improve Endurance',
  'Get Stronger',
];

function renderProfile() {
  const freshUser = requireAuth();
  const workouts = getUserWorkouts(freshUser.email);
  const weightEntries = getUserWeights(freshUser.email).sort((a, b) => a.date.localeCompare(b.date));
  const { currentStreak, bestStreak } = computeStreaks(workouts);
  const latestWeight = weightEntries[weightEntries.length - 1];

  profileTitle.textContent = `${freshUser.name || freshUser.email}'s profile`;
  profileSubcopy.textContent = 'Update your account details, training goal, and personal notes.';
  profileAvatar.textContent = getInitials(freshUser.name, freshUser.email);

  document.getElementById('profile-name').value = freshUser.name || '';
  document.getElementById('profile-email').value = freshUser.email;
  document.getElementById('profile-goal').value = PRESET_GOALS.includes(freshUser.fitnessGoal)
    ? freshUser.fitnessGoal
    : 'Build Consistency';
  document.getElementById('profile-custom-goal').value = PRESET_GOALS.includes(freshUser.fitnessGoal)
    ? ''
    : (freshUser.fitnessGoal || '');
  document.getElementById('profile-bio').value = freshUser.bio || '';

  profileStats.innerHTML = `
    <div class="profile-stat-item"><span>Name</span><strong>${freshUser.name || '—'}</strong></div>
    <div class="profile-stat-item"><span>Email</span><strong>${freshUser.email}</strong></div>
    <div class="profile-stat-item"><span>Goal</span><strong>${freshUser.fitnessGoal || 'Not set'}</strong></div>
    <div class="profile-stat-item"><span>Total workouts</span><strong>${workouts.length}</strong></div>
    <div class="profile-stat-item"><span>Current streak</span><strong>${currentStreak} days</strong></div>
    <div class="profile-stat-item"><span>Best streak</span><strong>${bestStreak} days</strong></div>
    <div class="profile-stat-item"><span>Latest weigh-in</span><strong>${latestWeight ? `${latestWeight.weight} lbs on ${formatReadableDate(latestWeight.date)}` : 'No weigh-ins yet'}</strong></div>
  `;
}

profileForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = document.getElementById('profile-name').value.trim();
  const selectedGoal = document.getElementById('profile-goal').value;
  const customGoal = document.getElementById('profile-custom-goal').value.trim();
  const bio = document.getElementById('profile-bio').value.trim();

  if (!name) return void (profileMessage.textContent = 'Please enter your name.');

  const updatedUser = updateUser(currentUser.email, (user) => ({
    ...user,
    name,
    fitnessGoal: customGoal || selectedGoal,
    bio,
  }));

  if (!updatedUser) return void (profileMessage.textContent = 'Could not update your profile.');

  profileMessage.textContent = 'Profile saved successfully.';
  showToast('Profile updated.', 'success');
  renderProfile();
});

renderProfile();
