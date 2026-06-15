import { computeStreaks, getDailyTip, getQuickSummary, renderNavbar, requireAuth } from './common.js';

const currentUser = requireAuth();
renderNavbar('mission');

const missionTitle = document.getElementById('mission-title');
const missionGoal = document.getElementById('mission-goal');
const missionTip = document.getElementById('mission-tip');
const missionStreak = document.getElementById('mission-streak');
const missionSummary = document.getElementById('mission-summary');

const displayName = currentUser.name || currentUser.email;
missionTitle.textContent = `${displayName}, your mission is momentum.`;
missionGoal.textContent = currentUser.fitnessGoal || 'No goal selected yet';
missionTip.textContent = getDailyTip(currentUser.fitnessGoal);

const { workouts } = getQuickSummary(currentUser);
const { currentStreak } = computeStreaks(workouts);
missionStreak.textContent = String(currentStreak);

missionSummary.textContent = workouts.length
  ? `You have logged ${workouts.length} workouts so far. Keep the streak alive with another session.`
  : 'No workouts logged yet. Your first entry starts the streak.';
