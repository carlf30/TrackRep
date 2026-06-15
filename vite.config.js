import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        register: resolve(__dirname, 'register.html'),
        reset: resolve(__dirname, 'reset.html'),
        goal: resolve(__dirname, 'goal.html'),
        mission: resolve(__dirname, 'mission.html'),
        dashboard: resolve(__dirname, 'dashboard.html'),
        profile: resolve(__dirname, 'profile.html'),
      },
    },
  },
});
