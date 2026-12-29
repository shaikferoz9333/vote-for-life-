/**
 * store.js — Single Source of Truth (Pub/Sub + localStorage persistence)
 *
 * Persists user preferences (theme, personal voter pledge) and Quiz attempt history.
 * Module progress bars & checklists were intentionally removed for a cleaner experience.
 */

const STORAGE_KEY = 'vote_for_life_state_v2';

const defaultState = {
  theme: 'light',
  pledged: false,
  quizHistory: [],           // [{ id, date, category, score, total, pct, bestStreak }]
  bestScorePct: null
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      ...parsed,
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : []
    };
  } catch {
    return { ...defaultState };
  }
}

let state = loadState();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Graceful fallback when storage is unavailable
  }
}

function emit() {
  listeners.forEach((fn) => fn(getState()));
}

export function getState() {
  return {
    ...state,
    quizHistory: [...state.quizHistory]
  };
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setTheme(theme) {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  persist();
  emit();
}

export function toggleTheme() {
  setTheme(state.theme === 'dark' ? 'light' : 'dark');
}

export function togglePledge() {
  state.pledged = !state.pledged;
  persist();
  emit();
}

export function recordQuizAttempt({ category, score, total, bestStreak }) {
  const pct = Math.round((score / total) * 100);
  const entry = {
    id: Date.now(),
    date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    category,
    score,
    total,
    pct,
    bestStreak
  };
  state.quizHistory = [entry, ...state.quizHistory].slice(0, 12);
  if (state.bestScorePct === null || pct > state.bestScorePct) {
    state.bestScorePct = pct;
  }
  persist();
  emit();
  return entry;
}

export function clearQuizHistory() {
  state.quizHistory = [];
  state.bestScorePct = null;
  persist();
  emit();
}
