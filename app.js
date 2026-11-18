/* =========================================================
   app.js — view routing, theme, marquee, live GitHub index
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;

  /* ---------- THEME ---------- */
  const meta = $('meta[name="theme-color"]');
  const label = $('#toggleLabel');
  const setTheme = (t) => {
    root.setAttribute('data-theme', t);
    localStorage.setItem('theme', t);
    if (label) label.textContent = t === 'dark' ? 'light' : 'dark';
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0d0d0d' : '#e9e9e4');
  };
  setTheme(localStorage.getItem('theme') ||
    (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark'));
  $('#toggle').addEventListener('click', () =>
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  /* ---------- NAV / ROUTING ---------- */
  const ROUTES = ['home', 'about', 'work', 'experience', 'education', 'contact'];
  const views = $$('.view');
  const navItems = $$('.nav-i');
  const nav = $('#nav');
  const burger = $('#burger');

  const route = () => (location.hash.replace(/^#\/?/, '') || 'home');
  const go = (r) => {
    if (!ROUTES.includes(r)) r = 'home';
    views.forEach(v => v.classList.toggle('active', v.dataset.route === r));
    navItems.forEach(n => n.classList.toggle('active', n.dataset.route === r));
    document.title = r === 'home' ? 'Aditya Satyanarayanan'
      : 'Aditya Satyanarayanan — ' + r;
    $('#stage').scrollTop = 0;
    window.scrollTo(0, 0);
    nav.classList.remove('open');
  };
  addEventListener('hashchange', () => go(route()));
  go(route());

  burger.addEventListener('click', () => nav.classList.toggle('open'));

  /* ---------- MARQUEE (seamless) ---------- */
  const trow = $('#tickerRow');
  if (trow && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    trow.innerHTML += trow.innerHTML; // duplicate for -50% loop
  }

  /* ---------- LIVE GITHUB INDEX ---------- */
  const USER = 'adityastyn';
  const FEATURED = new Set(['Portfolio', 'Privacy-Budget-Visualizer', 'devops-k8s-projects', 'ShopEase']);
  const DESC = {
    'Sattvam-Android': 'android waste-management assistant',
    'Prep-Mate-AI': 'ai study companion',
    'OpsLens': 'systems & pipeline observability',
    'RaktShak': 'blood-bank management',
    'MemoraAR': 'augmented-reality memory experiment',
    'Memora': 'memory companion app',
    'ecom-devops': 'terraform infra for e-commerce',
    'DBMS-Restaurant-Management-System': 'restaurant database system',
    'DAA-Sudoku-Solver-Backtracking': 'backtracking sudoku solver'
  };
  const FALLBACK = [
    { name: 'Sattvam-Android', language: 'Kotlin' },
    { name: 'Prep-Mate-AI', language: 'Python' },
    { name: 'OpsLens', language: 'Python' },
    { name: 'RaktShak', language: 'Python' }
  ];
  const titleize = (s) => s.replace(/[-_]/g, ' ').replace(/\b\w/g, m => m.toUpperCase());

  const addRow = (r) => {
    const a = document.createElement('a');
    a.className = 'row';
    a.href = r.html_url || `https://github.com/${USER}/${r.name}`;
    a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML =
      `<span class="row-name">${titleize(r.name)}</span>` +
      `<span class="row-meta">${r.description ? r.description.toLowerCase() : (DESC[r.name] || 'code & notes on github')}</span>` +
      `<span class="row-stack">${r.language || 'Code'}</span>`;
    $('#workIndex').appendChild(a);
  };

  (async () => {
    const tag = $('#workTag');
    try {
      const res = await fetch(`https://api.github.com/users/${USER}/repos?sort=updated&per_page=100`);
      if (!res.ok) throw 0;
      const all = await res.json();
      const count = all.filter(r => !r.fork).length;
      if (tag) tag.textContent = `${count} public repos`;
      all.filter(r => !r.fork && !FEATURED.has(r.name))
        .sort((a, b) => (b.stargazers_count - a.stargazers_count) || (new Date(b.updated_at) - new Date(a.updated_at)))
        .slice(0, 5)
        .forEach(addRow);
    } catch (e) {
      if (tag) tag.textContent = 'github.com/adityastyn';
      FALLBACK.forEach(addRow);
    }
  })();
})();
