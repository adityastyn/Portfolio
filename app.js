/* =========================================================
   app.js — profiles, routing, per-profile backgrounds, previews
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fine = matchMedia('(pointer:fine)').matches;

  /* ---------- ICONS ---------- */
  const ICONS = {
    code: `<svg viewBox="0 0 100 100" class="ico"><path d="M36 28 15 50 36 72"/><path d="M64 28 85 50 64 72"/><path d="M55 21 45 79"/></svg>`,
    window: `<svg viewBox="0 0 100 100" class="ico"><rect x="20" y="26" width="60" height="48" rx="7"/><path d="M20 41H80"/><circle class="fill" cx="29" cy="33.5" r="2.8"/><circle class="fill" cx="38" cy="33.5" r="2.8"/><circle class="fill" cx="47" cy="33.5" r="2.8"/></svg>`,
    network: `<svg viewBox="0 0 100 100" class="ico"><path d="M34 33 65 30"/><path d="M30 39 34 64"/><path d="M42 72 62 66"/><path d="M33 41 64 61"/><circle cx="27" cy="33" r="7"/><circle cx="72" cy="29" r="7"/><circle cx="35" cy="72" r="7"/><circle cx="69" cy="65" r="7"/></svg>`,
    spark: `<svg viewBox="0 0 100 100" class="ico"><path d="M50 12C54 40 60 46 88 50 60 54 54 60 50 88 46 60 40 54 12 50 40 46 46 40 50 12Z"/></svg>`,
    cloud: `<svg viewBox="0 0 100 100" class="ico"><path d="M33 69h35a15 15 0 0 0 3-29.6 19 19 0 0 0-36-4.4A14 14 0 0 0 32 69Z"/></svg>`
  };

  /* ---------- PROFILES ---------- */
  const PROFILES = {
    common: { accent:'#0798F2', icon:'code', roleName:'Engineer, full spectrum',
      about:'Computer-science engineer building across full-stack, ML, AI and the cloud — and shipping it to production.',
      skills:['Python','PyTorch','React','Docker','Kubernetes','AWS','Terraform','Kotlin','LLMs','Differential Privacy','Node.js','SQL'],
      project:{ name:'Privacy Budget Visualizer', line:'Auditing how much private information ML systems leak.', repo:'Privacy-Budget-Visualizer' },
      resume:'resume.pdf' },
    fullstack: { accent:'#00BFB9', icon:'window', roleName:'Full-Stack Developer',
      about:'I build the whole product — database, API, and the interface people actually click.',
      skills:['React','Node.js','JavaScript','REST APIs','Kotlin','Android','HTML','CSS','MongoDB','SQL','Git'],
      project:{ name:'ShopEase', line:'A cloud-hosted store that redeploys itself on every push.', repo:'ShopEase' },
      resume:'resume-fullstack.pdf' },
    ml: { accent:'#7C5CFF', icon:'network', roleName:'Machine Learning Engineer',
      about:'I train models and keep them honest — lately, measuring how much private data they give away.',
      skills:['PyTorch','scikit-learn','NumPy','Pandas','Differential Privacy','Python','Jupyter','Model Evaluation'],
      project:{ name:'Privacy Budget Visualizer', line:'Tracking cumulative privacy loss across composed ML systems.', repo:'Privacy-Budget-Visualizer' },
      resume:'resume-ml.pdf' },
    ai: { accent:'#FF4D9D', icon:'spark', roleName:'AI Engineer',
      about:'I turn models into products — retrieval, agents, and the glue that makes AI genuinely useful.',
      skills:['LLMs','RAG','Prompt Engineering','Vector DBs','Python','Agents','APIs','PyTorch'],
      project:{ name:'Prep-Mate AI', line:'An AI companion that structures interview and exam prep.', repo:'Prep-Mate-AI' },
      resume:'resume-ai.pdf' },
    cloud: { accent:'#FF9F1C', icon:'cloud', roleName:'Cloud Engineer',
      about:'I get software running reliably — containers, pipelines, and infrastructure as code.',
      skills:['Docker','Kubernetes','Jenkins','AWS','Terraform','CI/CD','Nginx','Linux','Bash'],
      project:{ name:'DevOps on Kubernetes', line:'CI/CD and blue-green deploys for a healthcare workload.', repo:'devops-k8s-projects' },
      resume:'resume-cloud.pdf' }
  };
  const BG_MODE = { common:'particles', fullstack:'grid', ml:'network', ai:'sparkles', cloud:'waves' };

  /* ---------- contrast ---------- */
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); const c = [(n>>16&255),(n>>8&255),(n&255)].map(v => { v/=255; return v<=.03928 ? v/12.92 : ((v+.055)/1.055)**2.4; }); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
  const contrast = (a,b) => { const [h,l]=[Math.max(a,b),Math.min(a,b)]; return (h+.05)/(l+.05); };
  const inkFor = (hex) => contrast(lum(hex), lum('#0d0d0d')) >= contrast(lum(hex), lum('#ffffff')) ? '#0D0D0D' : '#FFFFFF';

  /* ---------- THEME ---------- */
  const metaT = $('meta[name="theme-color"]');
  const setTheme = (t) => { root.setAttribute('data-theme', t); localStorage.setItem('theme', t);
    if (metaT) metaT.setAttribute('content', t === 'dark' ? '#0d0d0d' : '#f2f2f2'); readColors(); };
  $('#toggle').addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  /* ---------- PROFILE SWITCH ---------- */
  const heroIco = $('#heroIco'), barIco = $('#barIco');
  let cur = 'common';
  const chips = $$('.chip');
  const marqueeRow = $('#marqueeRow');
  const renderMarquee = (skills) => {
    const items = skills.map(s => `<span>${s}</span><b></b>`).join('');
    marqueeRow.innerHTML = reduce ? items : items + items;
  };
  const setProfile = (key) => {
    const p = PROFILES[key] || PROFILES.common;
    if (!PROFILES[key]) key = 'common';
    root.style.setProperty('--accent', p.accent);
    root.style.setProperty('--accent-ink', inkFor(p.accent));
    root.setAttribute('data-profile', key);
    chips.forEach(c => c.classList.toggle('active', c.dataset.profile === key));
    barIco.innerHTML = ICONS[p.icon];
    heroIco.innerHTML = ICONS[p.icon];
    heroIco.classList.remove('draw'); void heroIco.offsetWidth; heroIco.classList.add('draw');
    $('#heroAbout').textContent = p.about;
    $('#roleName').textContent = p.roleName;
    renderMarquee(p.skills);
    $('#hpName').textContent = p.project.name;
    $('#hpLine').textContent = p.project.line;
    $('#resumeBtn').setAttribute('href', p.resume);
    cur = key;
    localStorage.setItem('profile', key);
    readColors();
    initMode(BG_MODE[key] || 'particles');
  };
  chips.forEach(c => c.addEventListener('click', () => setProfile(c.dataset.profile)));

  /* ---------- ROUTING ---------- */
  const VIEWS = ['home', 'experience', 'projects', 'skills', 'contact'];
  const views = $$('.view'), tabEls = $$('.tabs a');
  const setView = (v) => {
    if (!VIEWS.includes(v)) v = 'home';
    views.forEach(s => s.classList.toggle('active', s.dataset.view === v));
    tabEls.forEach(a => a.classList.toggle('active', a.dataset.view === v));
    root.setAttribute('data-view', v);
    document.title = v === 'home' ? 'Aditya Satyanarayanan' : 'Aditya Satyanarayanan — ' + v;
    window.scrollTo(0, 0);
  };
  const routeHash = () => location.hash.replace(/^#\/?/, '') || 'home';
  addEventListener('hashchange', () => setView(routeHash()));
  $('#marquee').addEventListener('click', () => { location.hash = '#/skills'; });

  /* ---------- DATA ---------- */
  const USER = 'adityastyn';
  const PROJECTS = [
    { name:'Privacy Budget Visualizer', repo:'Privacy-Budget-Visualizer', letter:'P', blurb:'Auditing how much privacy ML systems leak.',
      text:'Tracks cumulative privacy loss under sequential composition across independent educational ML systems — turning the abstract math of differential privacy into something you can see and audit.', tags:['Python','Differential Privacy','ML'] },
    { name:'DevOps on Kubernetes', repo:'devops-k8s-projects', letter:'K', blurb:'CI/CD and blue-green deploys on Kubernetes.',
      text:'Jenkins pipelines, Docker builds, blue-green deployments and DevSecOps gates baked into the path from commit to a Kubernetes cluster, built around a healthcare workload.', tags:['Kubernetes','Jenkins','Docker','CI/CD'] },
    { name:'ShopEase', repo:'ShopEase', letter:'S', blurb:'A store that redeploys itself on every push.',
      text:'Cloud-native e-commerce app with automated delivery — AWS infrastructure, Git-driven Jenkins builds and zero-downtime Nginx blue-green rollouts.', tags:['AWS','Docker','Nginx'] },
    { name:'Prep-Mate AI', repo:'Prep-Mate-AI', letter:'A', blurb:'An AI companion for interview & exam prep.',
      text:'An AI-powered study companion that helps structure and pace interview and exam preparation.', tags:['AI','Python'] },
    { name:'Sattvam Android', repo:'Sattvam-Android', letter:'S', blurb:'Android assistant for construction-waste.',
      text:'A native Android app, written in Kotlin, for managing and tracking construction-waste on site.', tags:['Kotlin','Android'] },
    { name:'OpsLens', repo:'OpsLens', letter:'O', blurb:'Observability for systems and pipelines.',
      text:'Tooling to observe and reason about the health of systems and delivery pipelines.', tags:['Python','DevOps'] },
    { name:'RaktShak', repo:'RaktShak', letter:'R', blurb:'Blood-bank management system.',
      text:'A management system linking blood donors, stock and requests in one place.', tags:['Python','DBMS'] },
    { name:'MemoraAR', repo:'MemoraAR', letter:'M', blurb:'An augmented-reality memory experiment.',
      text:'An experiment in memory and recall using augmented reality.', tags:['Python','AR'] }
  ];
  const ghIcon = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.6 2 12.3c0 4.5 2.9 8.4 6.8 9.7.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.4-3.4-1.4-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1.1 1.5 1.1.9 1.5 2.3 1.1 2.9.8.1-.7.3-1.1.6-1.4-2.7-.3-4.6-1.4-4.6-5.1 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.8-1.9 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10.3 10.3 0 0 0 22 12.3C22 6.6 17.5 2 12 2Z"/></svg>`;

  /* ---------- PROJECTS: list + preview ---------- */
  const selectProject = (i) => {
    const p = PROJECTS[i];
    $$('#projList .plist-item').forEach((el, j) => el.classList.toggle('active', j === i));
    $('#projPreview').innerHTML =
      `<div class="pv-media"><span>${p.letter}</span></div>
       <div class="pv-body">
         <span class="pv-k">project</span><h3>${p.name}</h3><p>${p.text}</p>
         <div class="pv-tags">${p.tags.map(t => `<span class="ptag">${t}</span>`).join('')}</div>
         <div class="pv-actions"><a href="https://github.com/${USER}/${p.repo}" target="_blank" rel="noopener">${ghIcon} Open in GitHub</a></div>
       </div>`;
  };
  const renderProjects = () => {
    $('#projList').innerHTML = PROJECTS.map((p, i) =>
      `<button class="plist-item" data-i="${i}"><span class="pli-name">${p.name}</span><span class="pli-meta">${p.tags[0]}</span></button>`).join('');
    $$('#projList .plist-item').forEach(el => el.addEventListener('click', () => selectProject(+el.dataset.i)));
  };

  /* ---------- LINKEDIN POSTS ---------- */
  const POSTS = [
    { title:'Shipping my first blue-green deployment', text:'What I learned wiring zero-downtime releases into a Jenkins + Kubernetes pipeline — and the mistakes I made first.' },
    { title:'Why I got into differential privacy', text:'A short note on measuring what a model actually leaks, and why it matters for responsible AI.' },
    { title:'From notebook to production', text:'The real gap between a trained model and a running service, and the tooling that closes it.' }
  ];
  const liIcon = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.4 20.4h-3.5v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.2ZM5.3 7.4a2.1 2.1 0 1 1 0-4.1 2.1 2.1 0 0 1 0 4.1ZM7.1 20.4H3.5V9h3.6v11.4Z"/></svg>`;
  const renderPosts = () => {
    $('#posts').innerHTML = POSTS.map((p, i) =>
      `<article class="post" data-i="${i}"><span class="post-k">linkedin</span><h4 class="post-t">${p.title}</h4><p class="post-x">${p.text}</p></article>`).join('');
    $$('#posts .post').forEach(el => el.addEventListener('click', () => {
      const p = POSTS[+el.dataset.i];
      openModal({ kick:'linkedin post', letter:'in', title:p.title, text:p.text, tags:[],
        actions:[{ label:'View on LinkedIn', href:'#', edit:'linkedin', icon:liIcon, primary:true }] });
    }));
  };

  /* ---------- SKILLS ---------- */
  const SKILLS = {
    'Languages': ['Python','JavaScript','Kotlin','C / C++','SQL','Bash'],
    'ML & AI': ['PyTorch','scikit-learn','NumPy / Pandas','Differential Privacy','LLMs / RAG','Prompt Engineering'],
    'Cloud & DevOps': ['Docker','Kubernetes','Jenkins','AWS','Terraform','CI/CD','Nginx'],
    'Web & Mobile': ['React','Node.js','REST APIs','Android','HTML / CSS','Git']
  };
  const renderSkills = () => {
    $('#skCols').innerHTML = Object.entries(SKILLS).map(([k, v]) =>
      `<div class="sk-cat"><h4>${k}</h4><ul>${v.map(s => `<li>${s}</li>`).join('')}</ul></div>`).join('');
  };

  /* ---------- MODAL ---------- */
  const modal = $('#modal');
  const openModal = ({ kick, letter, title, text, tags = [], actions = [] }) => {
    $('#mMedia').innerHTML = `<span>${letter || ''}</span>`;
    $('#mKick').textContent = kick || ''; $('#mTitle').textContent = title || ''; $('#mText').textContent = text || '';
    $('#mTags').innerHTML = tags.map(t => `<span class="ptag">${t}</span>`).join('');
    $('#mActions').innerHTML = actions.map(a =>
      `<a class="${a.primary ? 'm-primary' : 'm-ghost'}" href="${a.href}" ${a.edit ? `data-edit="${a.edit}"` : ''} target="_blank" rel="noopener">${a.icon || ''}${a.label}</a>`).join('');
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
  };
  const closeModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); };
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  /* ---------- CONTACT ---------- */
  $('#cform').addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.target;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const subj = encodeURIComponent('Portfolio — ' + f.name.value);
    const body = encodeURIComponent(f.message.value + '\n\n— ' + f.name.value + ' · ' + f.email.value);
    location.href = `mailto:adityasatyanarayanan@gmail.com?subject=${subj}&body=${body}`;
  });

  /* ---------- PARALLAX ---------- */
  if (fine && !reduce) {
    addEventListener('mousemove', (e) => {
      const ox = e.clientX / innerWidth - .5, oy = e.clientY / innerHeight - .5;
      root.style.setProperty('--px', (ox * 18).toFixed(1) + 'px');
      root.style.setProperty('--py', (oy * 18).toFixed(1) + 'px');
      mouse.x = e.clientX; mouse.y = e.clientY;
    });
  }

  /* ========== BACKGROUND: distinct mode per profile ========== */
  const cv = $('#bg'), cx = cv.getContext('2d');
  let W = 0, H = 0, parts = [], accent = [7,152,242], mode = 'particles', t = 0, gOff = 0, raf = 0;
  const mouse = { x: -1e5, y: -1e5 };
  const rnd = (m) => Math.random() * m;
  const mk = (n, f) => Array.from({ length: Math.max(0, Math.floor(n)) }, f);
  function readColors() {
    let a = getComputedStyle(root).getPropertyValue('--accent').trim();
    if (a.startsWith('#')) { if (a.length === 4) a = '#' + a.slice(1).split('').map(c => c + c).join('');
      const n = parseInt(a.slice(1), 16); accent = [n>>16&255, n>>8&255, n&255]; }
  }
  const col = (al) => `rgba(${accent[0]},${accent[1]},${accent[2]},${al})`;
  function initMode(m) {
    mode = m; const area = innerWidth * innerHeight;
    if (m === 'particles') parts = mk(Math.min(96, area / 18000), () => ({ x: rnd(W), y: rnd(H), vx: (Math.random()-.5)*.5, vy: (Math.random()-.5)*.5, r: Math.random()*1.7+.6 }));
    else if (m === 'network') parts = mk(Math.min(64, area / 28000), () => ({ x: rnd(W), y: rnd(H), vx: (Math.random()-.5)*.55, vy: (Math.random()-.5)*.55 }));
    else if (m === 'sparkles') parts = mk(Math.min(54, area / 34000), () => ({ x: rnd(W), y: rnd(H), s: rnd(9)+5, ph: rnd(6.28), tw: rnd(.03)+.015, sp: rnd(.35)+.15 }));
    else parts = [];
  }
  function resize() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    initMode(mode);
  }
  function drawParticles() {
    for (const p of parts) { p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x += W; if (p.x > W) p.x -= W; if (p.y < 0) p.y += H; if (p.y > H) p.y -= H;
      cx.fillStyle = col(.5); cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); }
  }
  function drawNetwork() {
    const D = 150;
    for (const p of parts) { p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
    cx.lineWidth = 1;
    for (let i = 0; i < parts.length; i++) {
      const a = parts[i];
      for (let j = i + 1; j < parts.length; j++) {
        const b = parts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < D) { cx.strokeStyle = col((1 - d / D) * .3); cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
      }
      cx.fillStyle = col(.65); cx.beginPath(); cx.arc(a.x, a.y, 2, 0, 7); cx.fill();
    }
  }
  function drawGrid() {
    gOff = (gOff + .35) % 64; cx.lineWidth = 1; cx.strokeStyle = col(.12);
    for (let x = -64 + gOff; x < W; x += 64) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H); cx.stroke(); }
    for (let y = -64 + gOff; y < H; y += 64) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
    cx.fillStyle = col(.5);
    for (let x = -64 + gOff; x < W; x += 64) for (let y = -64 + gOff; y < H; y += 64) { cx.beginPath(); cx.arc(x, y, 1.1, 0, 7); cx.fill(); }
  }
  function drawSparkles() {
    for (const p of parts) {
      p.ph += p.tw; p.y -= p.sp; if (p.y < -12) { p.y = H + 12; p.x = rnd(W); }
      const k = (Math.sin(p.ph) * .5 + .5) * p.s + 2;
      cx.strokeStyle = col(.55); cx.lineWidth = 1.4; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(p.x - k, p.y); cx.lineTo(p.x + k, p.y); cx.moveTo(p.x, p.y - k); cx.lineTo(p.x, p.y + k);
      const h = k * .5; cx.moveTo(p.x - h, p.y - h); cx.lineTo(p.x + h, p.y + h); cx.moveTo(p.x - h, p.y + h); cx.lineTo(p.x + h, p.y - h);
      cx.stroke();
    }
  }
  function drawWaves() {
    cx.lineWidth = 1.5;
    for (let w = 0; w < 4; w++) {
      const amp = 26 + w * 12, base = H * (0.3 + w * 0.17), freq = 0.006 + w * 0.0012, ph = t * (0.6 + w * 0.25);
      cx.strokeStyle = col(.22 - w * 0.03); cx.beginPath();
      for (let x = 0; x <= W; x += 10) { const y = base + Math.sin(x * freq + ph) * amp; x ? cx.lineTo(x, y) : cx.moveTo(x, y); }
      cx.stroke();
    }
  }
  function frame() {
    if (document.hidden) { raf = requestAnimationFrame(frame); return; }
    t += 0.016; cx.clearRect(0, 0, W, H);
    if (mode === 'particles') drawParticles();
    else if (mode === 'network') drawNetwork();
    else if (mode === 'grid') drawGrid();
    else if (mode === 'sparkles') drawSparkles();
    else if (mode === 'waves') drawWaves();
    raf = requestAnimationFrame(frame);
  }
  addEventListener('resize', resize);

  /* ---------- INIT ---------- */
  setTheme(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark'));
  renderProjects(); renderPosts(); renderSkills();
  resize();
  setProfile(localStorage.getItem('profile') || 'common');
  setView(routeHash());
  $('#heroProject').addEventListener('click', () => {
    const repo = (PROFILES[cur] || PROFILES.common).project.repo;
    const p = PROJECTS.find(x => x.repo === repo);
    if (p) openModal({ kick:'project', letter:p.letter, title:p.name, text:p.text, tags:p.tags,
      actions:[{ label:'Open in GitHub', href:'https://github.com/' + USER + '/' + p.repo, icon:ghIcon, primary:true }] });
  });
  if (!reduce) frame();
})();
