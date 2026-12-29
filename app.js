/**
 * app.js — Application Entry Point
 * Wires together:
 *   - Theme initialization & toggle button
 *   - Header active-route highlighting
 *   - Mobile navigation menu toggle
 *   - Hash router -> view component rendering
 */

import { getState, setTheme, toggleTheme } from './store.js';
import { initRouter } from './router.js';
import { renderHomeView } from './components/homeView.js';
import { renderLearnView } from './components/learnView.js';
import { renderWhyVoteView } from './components/whyVoteView.js';
import { renderImpactView } from './components/impactView.js';
import { renderConstitutionView } from './components/constitutionView.js';
import { renderQuizView } from './components/quizView.js';

const appEl = document.getElementById('app');
const themeBtn = document.getElementById('theme-toggle');
const menuBtn = document.getElementById('menu-toggle');
const mobileNav = document.getElementById('mobile-nav');

// 1. Apply persisted theme immediately
setTheme(getState().theme);

if (themeBtn) {
  themeBtn.addEventListener('click', () => toggleTheme());
}

// 2. Mobile menu toggle
function closeMobileMenu() {
  if (!menuBtn || !mobileNav) return;
  menuBtn.setAttribute('aria-expanded', 'false');
  mobileNav.hidden = true;
}

if (menuBtn && mobileNav) {
  menuBtn.addEventListener('click', () => {
    const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!isOpen));
    mobileNav.hidden = isOpen;
  });
}

// 2b. Tap-to-enlarge Logo Lightbox Modal
const logoBtn = document.getElementById('logo-preview-btn');
const logoModal = document.getElementById('logo-modal');
const logoClose = document.getElementById('logo-modal-close');

function openLogoModal() {
  if (!logoModal) return;
  logoModal.hidden = false;
  document.body.style.overflow = 'hidden';
  if (logoClose) logoClose.focus();
}

function closeLogoModal() {
  if (!logoModal || logoModal.hidden) return;
  logoModal.hidden = true;
  document.body.style.overflow = '';
  if (logoBtn) logoBtn.focus();
}

if (logoBtn) logoBtn.addEventListener('click', openLogoModal);
if (logoClose) logoClose.addEventListener('click', closeLogoModal);
if (logoModal) {
  logoModal.addEventListener('click', (e) => {
    if (e.target === logoModal) closeLogoModal();
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLogoModal();
});

// 3. Route dispatcher + document title updates
const PAGE_TITLES = {
  home: 'Vote for Life — Civic Guide for First-Time Voters',
  learn: 'Learn — Step-by-Step Guide, Parliament, MLA, MP, Ministers, Local & ECI | Vote for Life',
  'why-vote': 'Why Should We Vote — Good Leaders & Everyday Impact | Vote for Life',
  impact: 'Why Every Vote Matters — Telangana & India Turnout Data | Vote for Life',
  constitution: 'Constitution & Fundamental Rights | Vote for Life',
  quiz: 'Interactive Civic Quiz | Vote for Life'
};

function updateActiveNav(route) {
  document.querySelectorAll('[data-route]').forEach((link) => {
    const isMatch = link.getAttribute('data-route') === route;
    link.classList.toggle('active', isMatch);
    if (isMatch) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

initRouter(({ route, topicId, params }) => {
  closeMobileMenu();
  updateActiveNav(route);
  document.title = PAGE_TITLES[route] || PAGE_TITLES.home;

  switch (route) {
    case 'learn':
      renderLearnView(appEl, topicId);
      break;
    case 'why-vote':
      renderWhyVoteView(appEl);
      break;
    case 'impact':
      renderImpactView(appEl);
      break;
    case 'constitution':
      renderConstitutionView(appEl);
      break;
    case 'quiz':
      renderQuizView(appEl, params);
      break;
    case 'home':
    default:
      renderHomeView(appEl);
      break;
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
});
