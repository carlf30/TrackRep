import { getUsers, saveUsers, setCurrentUser, updateUser } from './storage.js';
import { attachGuestThemeToggle, showToast } from './common.js';

attachGuestThemeToggle();

const registerForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');
const resetForm = document.getElementById('reset-form');

if (registerForm) {
  registerForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim().toLowerCase();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const message = document.getElementById('register-message');

    const users = getUsers();
    const existingUser = users.find((user) => user.email === email);

    if (!name) return void (message.textContent = 'Please enter your name.');
    if (existingUser) return void (message.textContent = 'An account with that email already exists.');
    if (password.length < 6) return void (message.textContent = 'Password must be at least 6 characters.');
    if (password !== confirmPassword) return void (message.textContent = 'Passwords do not match.');

    const newUser = {
      id: `user_${Date.now()}`,
      name,
      email,
      password,
      fitnessGoal: '',
      bio: '',
      onboardingComplete: false,
      themePreference: document.body.dataset.theme || 'dark',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    showToast('Account created. Let’s choose your goal.', 'success');
    window.location.href = './goal.html';
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;
    const message = document.getElementById('login-message');

    const matchedUser = getUsers().find(
      (user) => user.email === email && user.password === password,
    );

    if (!matchedUser) return void (message.textContent = 'Invalid email or password.');

    setCurrentUser(matchedUser);
    showToast(`Welcome back, ${matchedUser.name || matchedUser.email}.`, 'success');
    window.location.href = matchedUser.onboardingComplete ? './mission.html' : './goal.html';
  });
}

if (resetForm) {
  resetForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const email = document.getElementById('reset-email').value.trim().toLowerCase();
    const password = document.getElementById('reset-password').value;
    const confirmPassword = document.getElementById('reset-confirm-password').value;
    const message = document.getElementById('reset-message');

    if (password.length < 6) return void (message.textContent = 'New password must be at least 6 characters.');
    if (password !== confirmPassword) return void (message.textContent = 'Passwords do not match.');

    const updatedUser = updateUser(email, (user) => ({ ...user, password }));
    if (!updatedUser) return void (message.textContent = 'No account was found with that email.');

    message.textContent = 'Password updated. Redirecting to login...';
    showToast('Password updated.', 'success');
    setTimeout(() => {
      window.location.href = './index.html';
    }, 1000);
  });
}
