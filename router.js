/**
 * router.js — Hash-based Client-Side SPA Router
 *
 * Supported routes:
 *   #/home              -> HomeView
 *   #/learn             -> LearnView (defaults to 'guide')
 *   #/learn/:topicId    -> LearnView ('guide' | 'parliament' | 'mla' | 'mp' | 'ministers' | 'local' | 'eci')
 *   #/why-vote          -> WhyVoteView ("Why Should We Vote")
 *   #/impact            -> ImpactView ("Why Every Vote Matters")
 *   #/constitution      -> ConstitutionView (Standalone Constitution & Fundamental Rights)
 *   #/quiz              -> QuizView (optional ?cat=mp etc.)
 *
 * Why hash routing?
 *   Works seamlessly on static file hosts, GitHub Pages, or local dev servers
 *   without requiring server-side rewrite rules.
 */

const VALID_LEARN_TOPICS = new Set([
  'guide',
  'parliament',
  'mla',
  'mp',
  'ministers',
  'local',
  'eci'
]);

export function parseHash(hash = window.location.hash) {
  const cleaned = (hash || '#/home').replace(/^#\/?/, '').trim();
  const [pathPart, queryPart] = cleaned.split('?');
  const segments = (pathPart || 'home').split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart || '');

  const primary = segments[0] || 'home';

  if (primary === 'learn') {
    const requestedTopic = segments[1] || 'guide';
    if (requestedTopic === 'constitution') {
      return { route: 'constitution', topicId: null, params };
    }
    const topicId = VALID_LEARN_TOPICS.has(requestedTopic) ? requestedTopic : 'guide';
    return { route: 'learn', topicId, params };
  }

  if (primary === 'why-vote' || primary === 'why-should-we-vote') {
    return { route: 'why-vote', topicId: null, params };
  }

  if (primary === 'impact' || primary === 'why-every-vote-matters') {
    return { route: 'impact', topicId: null, params };
  }

  if (primary === 'constitution') {
    return { route: 'constitution', topicId: null, params };
  }

  if (primary === 'quiz') {
    return { route: 'quiz', topicId: null, params };
  }

  return { route: 'home', topicId: null, params };
}

export function navigate(path) {
  const normalized = path.startsWith('#') ? path : `#/${path.replace(/^\//, '')}`;
  if (window.location.hash === normalized) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = normalized;
  }
}

export function initRouter(onRouteChange) {
  const handle = () => {
    const parsed = parseHash(window.location.hash);
    onRouteChange(parsed);
  };

  window.addEventListener('hashchange', handle);
  handle(); // Initial route render

  return () => window.removeEventListener('hashchange', handle);
}
