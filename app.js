/* =========================================================
   app.js — routing, theme, editor interactions, bg network
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const finePointer = matchMedia('(pointer:fine)').matches;
  const root = document.documentElement;

  /* ---------- background-network state (declared early; used by theme) ---------- */
  const canvas = $('#bg-net');
  const ctx = canvas.getContext('2d');
  const mouse = { x: -9999, y: -9999 };
  let W = 0, H = 0, DPR = 1, nodes = [], raf = 0;
  let COL = '#2b4a66', HOT = '#0392fa';

  const hexA = (hex, a) => {
    const h = hex.replace('#', '').trim();
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };
  const drawStatic = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) { ctx.fillStyle = hexA(COL, .5); ctx.beginPath(); ctx.arc(n.x, n.y, 1.4 * DPR, 0, 7); ctx.fill(); }
  };
  const netRecolor = () => {
    const cs = getComputedStyle(root);
    COL = (cs.getPropertyValue('--net') || '#2b4a66').trim() || '#2b4a66';
    HOT = (cs.getPropertyValue('--net-hot') || '#0392fa').trim() || '#0392fa';
    if (reduce) drawStatic();
  };

  /* ---------- THEME ---------- */
  const metaTheme = $('meta[name="theme-color"]');
  const applyTheme = (t) => {
    root.setAttribute('data-theme', t);
    localStorage.setItem('theme', t);
    const sbTheme = $('#sbTheme'); if (sbTheme) sbTheme.textContent = t;
    if (metaTheme) metaTheme.setAttribute('content', t === 'dark' ? '#0e1217' : '#f4f7fb');
    netRecolor();
  };
  const saved = localStorage.getItem('theme');
  applyTheme(saved || (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark'));
  $('#themeToggle').addEventListener('click', () =>
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  /* ---------- ROUTING ---------- */
  const ROUTES = ['home', 'about', 'work', 'experience', 'education', 'contact'];
  const FILES = { home: 'home.md', about: 'about.md', work: 'work.json',
    experience: 'experience.md', education: 'education.md', contact: 'contact.md' };
  const panels = $$('.panel');
  const tabs = $$('.tab');
  const underline = $('#tabUnderline');
  const content = $('#content');

  const positionUnderline = () => {
    const active = $('.tab.active');
    if (!active) return;
    underline.style.left = active.offsetLeft + 'px';
    underline.style.width = active.offsetWidth + 'px';
  };
  const setRoute = (route) => {
    if (!ROUTES.includes(route)) route = 'home';
    panels.forEach(p => p.classList.toggle('active', p.dataset.route === route));
    tabs.forEach(t => {
      const on = t.dataset.route === route;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
    positionUnderline();
    const file = $('#tb-file'); if (file) file.textContent = FILES[route];
    const sec = $('#sbSection'); if (sec) sec.textContent = route;
    content.scrollTop = 0;
  };
  const routeFromHash = () => (location.hash.replace(/^#\/?/, '') || 'home');
  addEventListener('hashchange', () => setRoute(routeFromHash()));
  addEventListener('resize', positionUnderline);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(positionUnderline);
  setRoute(routeFromHash());
  setTimeout(positionUnderline, 300);

  /* ---------- STATUS BAR CLOCK ---------- */
  const clock = $('#sbClock');
  const tick = () => { if (clock) clock.textContent =
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  tick(); setInterval(tick, 30000);

  /* ---------- WINDOW CONTROLS ---------- */
  $$('.win').forEach(btn => btn.addEventListener('click', () => {
    if (btn.dataset.win === 'max') {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    } else {
      $('.app').animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(.985)' }, { transform: 'scale(1)' }],
        { duration: 260, easing: 'ease' });
    }
  }));

  /* ---------- CARD GLOW TRACKING ---------- */
  if (finePointer) {
    document.addEventListener('mousemove', (e) => {
      const card = e.target.closest('.fcard');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  /* ---------- CONTACT FORM ---------- */
  $('#contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const subj = encodeURIComponent('Portfolio — ' + f.name.value);
    const body = encodeURIComponent(f.message.value + '\n\n— ' + f.name.value + ' · ' + f.email.value);
    location.href = `mailto:adityasatyanarayanan@gmail.com?subject=${subj}&body=${body}`;
  });

  /* ---------- LIVE GITHUB ---------- */
  const USER = 'adityastyn';
  const FEATURED = new Set(['Portfolio', 'Privacy-Budget-Visualizer', 'devops-k8s-projects', 'ShopEase']);
  const LANG = { Python:'#3572A5', JavaScript:'#f1e05a', Kotlin:'#A97BFF', HTML:'#e34c26',
    CSS:'#563d7c', HCL:'#844FBA', TypeScript:'#3178c6', 'C++':'#f34b7d', C:'#8a8a8a',
    Java:'#b07219', Shell:'#89e051', 'Jupyter Notebook':'#DA5B0B' };
  const DESC = {
    'Sattvam-Android':'Native Android assistant for construction-waste management, written in Kotlin.',
    'Prep-Mate-AI':'An AI study companion that structures interview and exam preparation.',
    'OpsLens':'Tooling to observe and reason about the health of systems and pipelines.',
    'RaktShak':'Blood-bank management system linking donors, stock and requests.',
    'MemoraAR':'An augmented-reality experiment in memory and recall.',
    'Memora':'The memory-focused companion app behind the AR build.',
    'ecom-devops':'Terraform infrastructure-as-code provisioning an e-commerce stack.',
    'DBMS-Restaurant-Management-System':'A relational-database project: full restaurant management schema and app.',
    'DAA-Sudoku-Solver-Backtracking':'A Sudoku solver built to study backtracking and algorithm design.'
  };
  const FALLBACK = [
    { name:'Sattvam-Android', language:'Kotlin' }, { name:'Prep-Mate-AI', language:'Python' },
    { name:'OpsLens', language:'Python' }, { name:'RaktShak', language:'Python' },
    { name:'MemoraAR', language:'Python' }, { name:'ecom-devops', language:'HCL' }
  ];
  const svgUse = (id) => `<svg><use href="#${id}"/></svg>`;
  const titleize = (s) => s.replace(/[-_]/g, ' ').replace(/\b\w/g, m => m.toUpperCase());
  const describe = (r) => r.description || DESC[r.name] || `A ${(r.language || 'code')} project — notes and source on GitHub.`;

  const repoCard = (r, i) => {
    const lc = LANG[r.language] || '#8891a3';
    const el = document.createElement('article');
    el.className = 'repo';
    el.innerHTML = `
      <div class="repo-top">
        <span class="r-ic">${svgUse('i-repo')}</span>
        <a class="repo-link" href="${r.html_url || ('https://github.com/' + USER + '/' + r.name)}" target="_blank" rel="noopener" aria-label="Open ${r.name} on GitHub">${svgUse('i-ext')}</a>
      </div>
      <h4>${titleize(r.name)}</h4>
      <p>${describe(r)}</p>
      <div class="repo-meta">
        <span class="m"><i style="background:${lc}"></i>${r.language || 'Code'}</span>
        ${r.stargazers_count ? `<span class="m">${svgUse('i-star')} ${r.stargazers_count}</span>` : ''}
      </div>`;
    $('#repoGrid').appendChild(el);
    requestAnimationFrame(() => setTimeout(() => el.classList.add('in'), 70 * i));
  };

  async function loadRepos() {
    const loading = $('#repoLoading');
    try {
      const res = await fetch(`https://api.github.com/users/${USER}/repos?sort=updated&per_page=100`);
      if (!res.ok) throw new Error('gh');
      const all = await res.json();
      const count = all.filter(r => !r.fork).length;
      const repEl = $('#sbRepos'); if (repEl) repEl.innerHTML = `${svgUse('i-repo')} ${count} repos`;
      const note = $('#workNote'); if (note) note.innerHTML = `<span class="live-dot"></span>${count} public repos`;
      const list = all.filter(r => !r.fork && !FEATURED.has(r.name))
        .sort((a, b) => (b.stargazers_count - a.stargazers_count) || (new Date(b.updated_at) - new Date(a.updated_at)))
        .slice(0, 6);
      loading && loading.remove();
      list.forEach(repoCard);
    } catch (err) {
      loading && loading.remove();
      const repEl = $('#sbRepos'); if (repEl) repEl.innerHTML = `${svgUse('i-repo')} github`;
      FALLBACK.forEach(repoCard);
    }
  }
  loadRepos();

  /* ---------- BACKGROUND NETWORK (render) ---------- */
  const resize = () => {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = canvas.width = innerWidth * DPR;
    H = canvas.height = innerHeight * DPR;
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    const target = Math.min(84, Math.floor((innerWidth * innerHeight) / 17000));
    nodes = Array.from({ length: target }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .22 * DPR, vy: (Math.random() - .5) * .22 * DPR
    }));
    if (reduce) drawStatic();
  };
  const frame = () => {
    ctx.clearRect(0, 0, W, H);
    const LINK = 128 * DPR, MR = 170 * DPR;
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const near = Math.hypot(a.x - mouse.x, a.y - mouse.y) < MR;
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          const hot = near && Math.hypot(b.x - mouse.x, b.y - mouse.y) < MR;
          ctx.strokeStyle = hexA(hot ? HOT : COL, (1 - d / LINK) * (hot ? .4 : .16));
          ctx.lineWidth = DPR * (hot ? .8 : .6);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      ctx.fillStyle = hexA(near ? HOT : COL, near ? .9 : .45);
      ctx.beginPath(); ctx.arc(a.x, a.y, (near ? 2 : 1.4) * DPR, 0, 7); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  };
  if (finePointer && !reduce) {
    addEventListener('mousemove', (e) => { mouse.x = e.clientX * DPR; mouse.y = e.clientY * DPR; });
    addEventListener('mouseout', () => { mouse.x = mouse.y = -9999; });
  }
  addEventListener('resize', resize);
  resize();
  netRecolor();
  if (!reduce) frame();
})();
