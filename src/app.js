import {
  computeStreaks,
  downloadTextFile,
  formatReadableDate,
  getDailyTip,
  renderNavbar,
  requireAuth,
  showToast,
} from './common.js';
import {
  generateId,
  getUserWeights,
  getUserWorkouts,
  saveUserWeights,
  saveUserWorkouts,
} from './storage.js';

const currentUser = requireAuth();
renderNavbar('dashboard');

const welcomeText = document.getElementById('welcome-text');
const dashboardSubtitle = document.getElementById('dashboard-subtitle');
const dailyTip = document.getElementById('daily-tip');
const currentStreakEl = document.getElementById('current-streak');
const bestStreakEl = document.getElementById('best-streak');
const summary = document.getElementById('summary');
const workoutList = document.getElementById('workout-list');
const weeklyChart = document.getElementById('weekly-chart');
const monthlyChart = document.getElementById('monthly-chart');
const weightList = document.getElementById('weight-list');
const weightSummary = document.getElementById('weight-summary');

const workoutMessage = document.getElementById('workout-message');
const weightMessage = document.getElementById('weight-message');
const workoutForm = document.getElementById('workout-form');
const weightForm = document.getElementById('weight-form');
const categoryFilter = document.getElementById('category-filter');
const workoutSearch = document.getElementById('workout-search');
const clearFiltersButton = document.getElementById('clear-filters-btn');
const exportCsvButton = document.getElementById('export-workouts-btn');

const dateInput = document.getElementById('date');
const weightDateInput = document.getElementById('weight-date');

welcomeText.textContent = `Welcome back, ${currentUser.name || currentUser.email}.`;
dashboardSubtitle.textContent = `Goal: ${currentUser.fitnessGoal || 'Build Consistency'} • Track the work that moves you forward.`;
dailyTip.textContent = getDailyTip(currentUser.fitnessGoal);
document.getElementById('daily-tip-title').textContent = currentUser.fitnessGoal || 'Today’s focus';

function getWorkouts() {
  return getUserWorkouts(currentUser.email).sort((a, b) => b.date.localeCompare(a.date));
}

function getWeights() {
  return getUserWeights(currentUser.email).sort((a, b) => b.date.localeCompare(a.date));
}

function createBars(container, data, emptyText) {
  container.innerHTML = '';
  const maxValue = Math.max(...data.map((item) => item.value), 0);

  if (!maxValue) {
    container.innerHTML = `<div class="empty-state compact-empty"><p class="muted">${emptyText}</p></div>`;
    return;
  }

  data.forEach((item) => {
    const column = document.createElement('div');
    column.className = 'chart-col';
    const heightPercent = Math.max((item.value / maxValue) * 100, 8);
    column.innerHTML = `
      <span class="chart-value">${item.value}</span>
      <div class="chart-bar-wrap">
        <div class="chart-bar" style="height:${heightPercent}%"></div>
      </div>
      <span class="chart-label">${item.label}</span>
    `;
    container.appendChild(column);
  });
}

function buildWeeklyData(workouts) {
  const buckets = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    const iso = date.toISOString().split('T')[0];
    const label = date.toLocaleDateString(undefined, { weekday: 'short' });
    const value = workouts.filter((workout) => workout.date === iso).length;
    buckets.push({ label, value });
  }

  return buckets;
}

function buildMonthlyData(workouts) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const buckets = [];

  for (let offset = 3; offset >= 0; offset -= 1) {
    const end = new Date(today);
    end.setDate(today.getDate() - offset * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);

    const value = workouts.filter((workout) => {
      const workoutDate = new Date(`${workout.date}T00:00:00`);
      return workoutDate >= start && workoutDate <= end;
    }).length;

    buckets.push({ label: `W${4 - offset}`, value });
  }

  return buckets;
}

function renderWeightSection(weights) {
  weightList.innerHTML = '';

  if (!weights.length) {
    weightSummary.innerHTML = '<div class="empty-state compact-empty"><p class="muted">No weigh-ins saved yet.</p></div>';
    weightList.innerHTML = '<div class="empty-state compact-empty"><p class="muted">Add a weigh-in to start spotting your trend over time.</p></div>';
    return;
  }

  const latest = weights[0];
  const oldest = weights[weights.length - 1];
  const change = (latest.weight - oldest.weight).toFixed(1);
  const direction = Number(change) === 0 ? 'No change yet' : `${change > 0 ? '+' : ''}${change} lbs`;

  weightSummary.innerHTML = `
    <p><strong>Latest:</strong> ${latest.weight} lbs on ${formatReadableDate(latest.date)}</p>
    <p><strong>Overall change:</strong> ${direction}</p>
  `;

  weights.slice(0, 5).forEach((entry) => {
    const item = document.createElement('div');
    item.className = 'recent-item';
    item.innerHTML = `
      <div>
        <strong>${entry.weight} lbs</strong>
        <p class="muted">${formatReadableDate(entry.date)}</p>
      </div>
      <button class="delete-btn small-btn" data-weight-id="${entry.id}" type="button">Delete</button>
    `;
    weightList.appendChild(item);
  });

  weightList.querySelectorAll('[data-weight-id]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextWeights = getWeights().filter((entry) => entry.id !== button.dataset.weightId);
      saveUserWeights(currentUser.email, nextWeights);
      weightMessage.textContent = 'Weigh-in deleted.';
      showToast('Weigh-in deleted.', 'info');
      renderDashboard();
    });
  });
}

function filterWorkouts(workouts) {
  const filterValue = categoryFilter.value;
  const query = workoutSearch.value.trim().toLowerCase();

  return workouts.filter((workout) => {
    const categoryMatch = filterValue === 'All' || workout.category === filterValue;
    const searchTarget = [workout.exercise, workout.category, workout.notes, workout.date].join(' ').toLowerCase();
    const searchMatch = !query || searchTarget.includes(query);
    return categoryMatch && searchMatch;
  });
}

function renderWorkoutSummary(workouts, filteredWorkouts) {
  const categoriesUsed = [...new Set(workouts.map((workout) => workout.category))].length;
  const totalSets = workouts.reduce((sum, workout) => sum + Number(workout.sets), 0);
  const filterText = categoryFilter.value === 'All' ? 'All categories' : categoryFilter.value;
  const searchText = workoutSearch.value.trim();

  summary.innerHTML = `
    <p><strong>Total workouts:</strong> ${workouts.length}</p>
    <p><strong>Total sets logged:</strong> ${totalSets}</p>
    <p><strong>Categories trained:</strong> ${categoriesUsed}</p>
    <p><strong>Showing:</strong> ${filteredWorkouts.length} workout${filteredWorkouts.length === 1 ? '' : 's'} for ${filterText}${searchText ? ` matching “${searchText}”` : ''}</p>
  `;
}

function exportWorkoutsAsCsv(workouts) {
  if (!workouts.length) {
    showToast('Add a workout before exporting.', 'warning');
    return;
  }

  const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const rows = [
    ['Date', 'Exercise', 'Category', 'Sets', 'Reps', 'Weight', 'Notes'],
    ...workouts.map((workout) => [
      workout.date,
      workout.exercise,
      workout.category,
      workout.sets,
      workout.reps,
      workout.weight || '',
      workout.notes || '',
    ]),
  ];

  const csv = rows.map((row) => row.map(escape).join(',')).join('\n');
  downloadTextFile(`workout-history-${currentUser.email}.csv`, csv, 'text/csv;charset=utf-8');
  showToast('Workout history exported as CSV.', 'success');
}

function renderWorkoutList(workouts) {
  workoutList.innerHTML = '';
  const filteredWorkouts = filterWorkouts(workouts);

  if (!workouts.length) {
    renderWorkoutSummary([], []);
    workoutList.innerHTML = `
      <div class="empty-state">
        <h3>No workouts logged yet</h3>
        <p class="muted">Use the workout form above to add your first session and start building your streak.</p>
      </div>
    `;
    return;
  }

  if (!filteredWorkouts.length) {
    renderWorkoutSummary(workouts, filteredWorkouts);
    workoutList.innerHTML = `
      <div class="empty-state">
        <h3>No workouts match those filters</h3>
        <p class="muted">Try a different category or search term, or clear the filters to see everything again.</p>
      </div>
    `;
    return;
  }

  filteredWorkouts.forEach((workout) => {
    const card = document.createElement('article');
    card.className = 'workout-item';
    const volume = Number(workout.sets) * Number(workout.reps) * Number(workout.weight || 0);

    card.innerHTML = `
      <div class="workout-topline">
        <div>
          <h3>${workout.exercise}</h3>
          <p class="muted">${workout.category} • ${formatReadableDate(workout.date)}</p>
        </div>
        <button class="delete-btn small-btn" data-workout-id="${workout.id}" type="button">Delete</button>
      </div>
      <div class="workout-metrics">
        <span>${workout.sets} sets</span>
        <span>${workout.reps} reps</span>
        <span>${workout.weight ? `${workout.weight} lbs` : 'Bodyweight / none'}</span>
        <span>${volume ? `${volume.toFixed(0)} total volume` : 'No load volume'}</span>
      </div>
      <p>${workout.notes || 'No notes added.'}</p>
    `;

    workoutList.appendChild(card);
  });

  workoutList.querySelectorAll('[data-workout-id]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextWorkouts = getWorkouts().filter((entry) => entry.id !== button.dataset.workoutId);
      saveUserWorkouts(currentUser.email, nextWorkouts);
      workoutMessage.textContent = 'Workout deleted.';
      showToast('Workout deleted.', 'info');
      renderDashboard();
    });
  });

  renderWorkoutSummary(workouts, filteredWorkouts);
}

function renderDashboard() {
  const workouts = getWorkouts();
  const weights = getWeights();
  const { currentStreak, bestStreak } = computeStreaks(workouts);

  currentStreakEl.textContent = `${currentStreak} day${currentStreak === 1 ? '' : 's'}`;
  bestStreakEl.textContent = `${bestStreak} day${bestStreak === 1 ? '' : 's'}`;

  createBars(weeklyChart, buildWeeklyData(workouts), 'Log a workout to populate the weekly chart.');
  createBars(monthlyChart, buildMonthlyData(workouts), 'Log a workout to populate the monthly chart.');
  renderWorkoutList(workouts);
  renderWeightSection(weights);
}

workoutForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const newWorkout = {
    id: generateId('workout'),
    exercise: document.getElementById('exercise').value.trim(),
    category: document.getElementById('category').value,
    date: document.getElementById('date').value,
    sets: document.getElementById('sets').value,
    reps: document.getElementById('reps').value,
    weight: document.getElementById('weight').value,
    notes: document.getElementById('notes').value.trim(),
  };

  const workouts = getWorkouts();
  workouts.push(newWorkout);
  saveUserWorkouts(currentUser.email, workouts);
  workoutForm.reset();
  dateInput.value = new Date().toISOString().split('T')[0];
  workoutMessage.textContent = 'Workout added.';
  showToast('Workout added.', 'success');
  renderDashboard();
});

weightForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const entry = {
    id: generateId('weight'),
    date: document.getElementById('weight-date').value,
    weight: Number(document.getElementById('body-weight').value),
  };

  const weights = getWeights();
  weights.push(entry);
  saveUserWeights(currentUser.email, weights);
  weightForm.reset();
  weightDateInput.value = new Date().toISOString().split('T')[0];
  weightMessage.textContent = 'Weigh-in saved.';
  showToast('Weigh-in saved.', 'success');
  renderDashboard();
});

categoryFilter?.addEventListener('change', renderDashboard);
workoutSearch?.addEventListener('input', renderDashboard);

clearFiltersButton?.addEventListener('click', () => {
  categoryFilter.value = 'All';
  workoutSearch.value = '';
  renderDashboard();
  showToast('Workout filters cleared.', 'info');
});

exportCsvButton?.addEventListener('click', () => {
  exportWorkoutsAsCsv(filterWorkouts(getWorkouts()));
});

dateInput.value = new Date().toISOString().split('T')[0];
weightDateInput.value = new Date().toISOString().split('T')[0];
renderDashboard();
