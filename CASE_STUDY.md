# TrackRep — Portfolio Case Study

## Overview
TrackRep is a multi-page front-end fitness tracking app built with HTML, CSS, and JavaScript using Vite. The goal was to make it feel like a small product rather than a collection of disconnected screens.

## Problem
A lot of portfolio projects show isolated UI screens but not a full user flow. This project was designed to demonstrate:
- onboarding and account state
- persistent client-side storage
- filtered data views
- data visualization
- mobile navigation
- accessible form interactions
- a reusable styling system

## Solution
The app guides a user through:
1. registration
2. goal selection
3. a personalized mission page
4. a dashboard for workouts, weigh-ins, streaks, and charts
5. a profile page for updates and notes

## Tech Stack
- HTML
- CSS
- JavaScript (ES modules)
- Vite
- Vitest
- localStorage

## Engineering Highlights
- Shared utilities for auth, storage, and UI helpers
- Multi-page Vite configuration for cleaner production builds
- Goal-aware motivational tips
- Derived metrics like workout streaks and weight trend summaries
- Searchable and filterable workout history
- CSV export for workout data
- Theme preference stored per user
- Toast notifications for important actions

## UX Decisions
- Neutral color foundation with a limited accent palette
- Mission page between onboarding and tracking so the app feels more intentional
- Dashboard designed around the most common actions first
- Empty states written as guidance instead of dead ends
- Responsive navigation for smaller screens

## Tradeoffs
This version uses localStorage for simplicity, which makes it easy to run and demo. A production version would use secure auth, a database, and server-backed persistence.

## Future Improvements
- real authentication and email reset flow
- API-backed persistence
- richer charts
- personal records tracking
- workout templates
- drag-and-drop dashboard widgets
- end-to-end tests
