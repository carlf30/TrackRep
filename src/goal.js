import { attachGuestThemeToggle, showToast } from './common.js';
import { getCurrentUser, updateUser } from './storage.js';

attachGuestThemeToggle();

const currentUser = getCurrentUser();
if (!currentUser) {
  window.location.href = './index.html';
}

const goalForm = document.getElementById('goal-form');
const goalMessage = document.getElementById('goal-message');

goalForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const selectedGoal = document.getElementById('fitness-goal').value;
  const customGoal = document.getElementById('custom-goal').value.trim();
  const finalGoal = customGoal || selectedGoal;

  if (!finalGoal) return void (goalMessage.textContent = 'Please choose a goal or type your own.');

  const updatedUser = updateUser(currentUser.email, (user) => ({
    ...user,
    fitnessGoal: finalGoal,
    onboardingComplete: true,
  }));

  if (!updatedUser) return void (goalMessage.textContent = 'Could not update your goal. Please try again.');

  showToast('Goal saved.', 'success');
  window.location.href = './mission.html';
});
