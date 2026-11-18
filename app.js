
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fine = matchMedia('(pointer:fine)').matches;

  
  const ICONS = {
    code: `<svg viewBox="0 0 100 100" class="ico"><path d="M36 28 15 50 36 72"/><path d="M64 28 85 50 64 72"/><path d="M55 21 45 79"/></svg>`,
    window: `<svg viewBox="0 0 100 100" class="ico"><rect x="20" y="26" width="60" height="48" rx="7"/><path d="M20 41H80"/><circle class="fill" cx="29" cy="33.5" r="2.8"/><circle class="fill" cx="38" cy="33.5" r="2.8"/><circle class="fill" cx="47" cy="33.5" r="2.8"/></svg>`,
    network: `<svg viewBox="0 0 100 100" class="ico"><path d="M34 33 65 30"/><path d="M30 39 34 64"/><path d="M42 72 62 66"/><path d="M33 41 64 61"/><circle cx="27" cy="33" r="7"/><circle cx="72" cy="29" r="7"/><circle cx="35" cy="72" r="7"/><circle cx="69" cy="65" r="7"/></svg>`,
    spark: `<svg viewBox="0 0 100 100" class="ico"><path d="M50 12C54 40 60 46 88 50 60 54 54 60 50 88 46 60 40 54 12 50 40 46 46 40 50 12Z"/></svg>`,
    cloud: `<svg viewBox="0 0 100 100" class="ico"><path d="M33 69h35a15 15 0 0 0 3-29.6 19 19 0 0 0-36-4.4A14 14 0 0 0 32 69Z"/></svg>`
  };

  
  const PROFILES = {
    common: { accent:'#0798F2', icon:'code', roleName:'Engineer, full spectrum',
      about:'Computer-science engineer building across <b>full-stack</b>, <b>ML</b>, <b>AI</b> and the <b>cloud</b>, and shipping it to <b>production</b>.',
      me:'Final-year <b>B.Tech Computer Science</b> student at <b>SRM Institute of Science and Technology</b> who builds <b>AI/ML solutions end to end</b>: LLM-integrated pipelines, deep-learning models, REST APIs and dashboards. Interned at <b>IIT Madras</b> (Responsible AI) and <b>NIT Delhi</b>, and won <b>1st place</b> at the Schneider HMI Hackathon.',
      skills:['Python','PyTorch','React','Docker','Kubernetes','AWS','Terraform','Kotlin','LLMs','Differential Privacy','Node.js','SQL'],
      project:{ name:'Privacy Budget Visualizer', line:'Auditing how much private information ML systems leak.', repo:'Privacy-Budget-Visualizer' },
      resume:'resume.pdf' },
    fullstack: { accent:'#00BFB9', icon:'window', roleName:'Full-Stack Developer',
      about:'I build the whole <b>product</b>: <b>database</b>, <b>API</b>, and the <b>interface</b> people actually click.',
      me:'I like owning a product from the <b>database</b> to the screen. <b>Rakt-Shak</b>, a Java and MySQL blood bank system, took <b>1st place</b> at an advanced programming showcase, and <b>Sattvam</b> pairs a <b>FastAPI</b> backend on <b>MongoDB</b> with a native <b>Android</b> app built in Jetpack Compose.',
      skills:['React','Node.js','JavaScript','REST APIs','Kotlin','Android','HTML','CSS','MongoDB','SQL','Git'],
      project:{ name:'ShopEase', line:'A cloud-hosted store that redeploys itself on every push.', repo:'ShopEase' },
      resume:'resume-fullstack.pdf' },
    ml: { accent:'#7C5CFF', icon:'network', roleName:'Machine Learning Engineer',
      about:'I train <b>models</b> and keep them honest, lately by measuring how much <b>private data</b> they give away.',
      me:'At <b>NIT Delhi</b> I trained deep-learning regression models on telemetry from <b>2,700+ EV charging stations</b> and reached <b>94.5% R2</b>. At <b>IIT Madras</b> I benchmarked <b>differential privacy</b> libraries and surfaced a <b>7x</b> utility-error divergence.',
      skills:['PyTorch','scikit-learn','NumPy','Pandas','Differential Privacy','Python','Jupyter','Model Evaluation'],
      project:{ name:'Privacy Budget Visualizer', line:'Tracking cumulative privacy loss across composed ML systems.', repo:'Privacy-Budget-Visualizer' },
      resume:'resume-ml.pdf' },
    ai: { accent:'#FF4D9D', icon:'spark', roleName:'AI Engineer',
      about:'I turn <b>models</b> into products: <b>retrieval</b>, <b>agents</b>, and the glue that makes AI genuinely useful.',
      me:'I build <b>LLM-integrated</b> pipelines. <b>Sattvam</b> verifies <b>YOLOv8</b> detections with a <b>Llama-4-Scout</b> model to reach <b>95% detection accuracy</b>, and my <b>Responsible AI</b> work at IIT Madras audits privacy across systems.',
      skills:['LLMs','RAG','Prompt Engineering','Vector DBs','Python','Agents','APIs','PyTorch'],
      project:{ name:'Prep-Mate AI', line:'An AI companion that structures interview and exam prep.', repo:'Prep-Mate-AI' },
      resume:'resume-ai.pdf' },
    cloud: { accent:'#FF9F1C', icon:'cloud', roleName:'Cloud Engineer',
      about:'I get software running reliably: <b>containers</b>, <b>pipelines</b>, and <b>infrastructure as code</b>.',
      me:'I have working knowledge of <b>AWS</b> (S3, EC2), <b>Terraform</b> and <b>Ansible</b>, and I ship with <b>Git/GitHub</b> and <b>Agile</b> practices. The <b>Sattvam</b> backend serves images at <b>80ms</b> per-image inference on MongoDB.',
      skills:['Docker','Kubernetes','Jenkins','AWS','Terraform','CI/CD','Nginx','Linux','Bash'],
      project:{ name:'DevOps on Kubernetes', line:'CI/CD and blue-green deploys for a healthcare workload.', repo:'devops-k8s-projects' },
      resume:'resume-cloud.pdf' }
  };
  const BG_MODE = { common:'particles', fullstack:'grid', ml:'network', ai:'sparkles', cloud:'waves' };

  
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); const c = [(n>>16&255),(n>>8&255),(n&255)].map(v => { v/=255; return v<=.03928 ? v/12.92 : ((v+.055)/1.055)**2.4; }); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
  const contrast = (a,b) => { const [h,l]=[Math.max(a,b),Math.min(a,b)]; return (h+.05)/(l+.05); };
  const inkFor = (hex) => contrast(lum(hex), lum('#0d0d0d')) >= contrast(lum(hex), lum('#ffffff')) ? '#0D0D0D' : '#FFFFFF';

  
  const metaT = $('meta[name="theme-color"]');
  const setTheme = (t) => { root.setAttribute('data-theme', t); localStorage.setItem('theme', t);
    if (metaT) metaT.setAttribute('content', t === 'dark' ? '#0d0d0d' : '#f2f2f2'); readColors(); };
  $('#toggle').addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  
  const heroIco = $('#heroIco'), barIco = $('#barIco');
  const favEl = $('#favicon');
  const setFavicon = (iconKey, accentHex) => {
    const inner = ICONS[iconKey].replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/class="fill"/g, `fill="${accentHex}" stroke="none"`);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='#0d0d0d'/><g fill='none' stroke='${accentHex}' stroke-width='7' stroke-linecap='round' stroke-linejoin='round'>${inner}</g></svg>`;
    favEl.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(svg));
  };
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
    setFavicon(p.icon, p.accent);
    heroIco.innerHTML = ICONS[p.icon];
    heroIco.classList.remove('draw'); void heroIco.offsetWidth; heroIco.classList.add('draw');
    $('#heroAbout').innerHTML = p.about;
    $('#aboutMe').innerHTML = p.me;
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
  const ORDER = Object.keys(PROFILES);
  const nextProfile = () => setProfile(ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length]);
  heroIco.addEventListener('click', nextProfile);
  heroIco.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextProfile(); } });

  
  const VIEWS = ['home', 'experience', 'projects', 'skills', 'contact'];
  const TITLES = { home:'Aditya Satyanarayanan', experience:'Experience | Aditya Satyanarayanan', projects:'Projects | Aditya Satyanarayanan', skills:'Skills | Aditya Satyanarayanan', contact:'Contact me | Aditya Satyanarayanan' };
  const views = $$('.view'), tabEls = $$('.tabs a');
  const setView = (v) => {
    if (!VIEWS.includes(v)) v = 'home';
    views.forEach(s => s.classList.toggle('active', s.dataset.view === v));
    tabEls.forEach(a => a.classList.toggle('active', a.dataset.view === v));
    root.setAttribute('data-view', v);
    document.title = TITLES[v];
    window.scrollTo(0, 0);
  };
  const routeHash = () => location.hash.replace(/^#\/?/, '') || 'home';
  addEventListener('hashchange', () => setView(routeHash()));
  $('#marquee').addEventListener('click', () => { location.hash = '#/skills'; });

  
  const USER = 'adityastyn';
  const PROJECTS = [
    { name:'Privacy Budget Visualizer', repo:'Privacy-Budget-Visualizer', letter:'P', blurb:'Auditing how much privacy ML systems leak.',
      text:'Tracks <b>cumulative privacy loss</b> under <b>sequential composition</b> across independent educational ML systems. It turns the abstract math of <b>differential privacy</b> into something you can see and audit.', tags:['Python','Differential Privacy','ML'] },
    { name:'DevOps on Kubernetes', repo:'devops-k8s-projects', letter:'K', blurb:'CI/CD and blue-green deploys on Kubernetes.',
      text:'<b>Jenkins pipelines</b>, <b>Docker builds</b>, <b>blue-green deployments</b> and <b>DevSecOps gates</b> baked into the path from commit to a Kubernetes cluster, built around a healthcare workload.', tags:['Kubernetes','Jenkins','Docker','CI/CD'] },
    { name:'ShopEase', repo:'ShopEase', letter:'S', blurb:'A store that redeploys itself on every push.',
      text:'<b>Cloud-native e-commerce app</b> with automated delivery: <b>AWS infrastructure</b>, <b>Git-driven Jenkins builds</b> and <b>zero-downtime</b> Nginx blue-green rollouts.', tags:['AWS','Docker','Nginx'] },
    { name:'Prep-Mate AI', repo:'Prep-Mate-AI', letter:'A', blurb:'An AI companion for interview & exam prep.',
      text:'An <b>AI-powered study companion</b> that helps structure and pace interview and exam preparation.', tags:['AI','Python'] },
    { name:'Sattvam Android', repo:'Sattvam-Android', letter:'S', blurb:'Android assistant for construction-waste.',
      text:'A <b>native Android app</b>, written in <b>Kotlin</b>, for managing and tracking <b>construction-waste on site</b>.', tags:['Kotlin','Android'] },
    { name:'OpsLens', repo:'OpsLens', letter:'O', blurb:'Observability for systems and pipelines.',
      text:'Tooling to observe and reason about the <b>health of systems</b> and delivery pipelines.', tags:['Python','DevOps'] },
    { name:'RaktShak', repo:'RaktShak', letter:'R', blurb:'Blood-bank management system.',
      text:'A management system linking <b>blood donors</b>, stock and requests in one place.', tags:['Python','DBMS'] },
    { name:'MemoraAR', repo:'MemoraAR', letter:'M', blurb:'An augmented-reality memory experiment.',
      text:'An experiment in memory and recall using <b>augmented reality</b>.', tags:['Python','AR'] }
  ];
  const ghIcon = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.6 2 12.3c0 4.5 2.9 8.4 6.8 9.7.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.4-3.4-1.4-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1.1 1.5 1.1.9 1.5 2.3 1.1 2.9.8.1-.7.3-1.1.6-1.4-2.7-.3-4.6-1.4-4.6-5.1 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.8-1.9 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10.3 10.3 0 0 0 22 12.3C22 6.6 17.5 2 12 2Z"/></svg>`;

  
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

  
  const EXP = [
    { letter:'IIT', role:'WSAI Intern', org:'IIT Madras, Wadhwani School of Data Science and AI, Centre for Responsible AI', when:'Jun 2026 - Jul 2026',
      sum:'<b>Differential privacy auditor</b> across <b>3 institutional pipelines</b>, with a Streamlit dashboard.',
      pts:['Built a cross-system <b>Differential Privacy auditor</b> across <b>3 institutional pipelines</b> to support responsible and compliant use of AI, identifying <b>8 composition violations</b> in a stress-test cohort.',
           'Benchmarked <b>diffprivlib</b>, <b>OpenDP</b>, and <b>PyDP</b> implementations, surfacing a <b>7x utility-error divergence</b> and resolving core correctness issues.',
           'Delivered a <b>Streamlit dashboard</b> that turns audit data into actionable insights, showing single-system tracking misses <b>60%</b> of cross-departmental breaches.'] },
    { letter:'NIT', role:'Deep Learning Intern', org:'NIT Delhi, DAVISE Lab', when:'Jul 2025 - Aug 2025',
      sum:'<b>Deep-learning</b> forecasting on EV telemetry from <b>2,700+</b> charging stations at <b>94.5% R2</b>.',
      pts:['Developed <b>deep-learning regression models</b> on EV telemetry from <b>2,700+ charging stations</b>, reaching <b>94.5% R2</b> on discharge-time forecasting.',
           'Integrated external <b>RESTful APIs</b> and proprietary traffic data through a custom routing layer to serve real-time predictive insights.',
           'Built an automated <b>geospatial clustering pipeline</b> to optimize charging station allocation in high-demand urban zones.'] }
  ];
  const renderExperience = () => {
    $('#expList').innerHTML = EXP.map((e, i) =>
      `<button type="button" class="exp-card exp-btn" data-i="${i}"><span class="exp-main"><h3>${e.role}</h3><span class="exp-org">${e.org}</span><span class="exp-sum">${e.sum}</span><span class="exp-more">View details</span></span><span class="exp-side"><span class="exp-when">${e.when}</span></span></button>`).join('');
    $$('#expList .exp-btn').forEach(el => el.addEventListener('click', () => {
      const e = EXP[+el.dataset.i];
      openModal({ kick:e.when, letter:e.letter, title:e.role,
        text:`<p class="m-org">${e.org}</p><ul class="exp-list">${e.pts.map(x => `<li>${x}</li>`).join('')}</ul>`, tags:[], actions:[] });
    }));
  };

  const SKILLS = {
    'Languages': ['Python','C / C++','SQL','Java','JavaScript','HTML / CSS'],
    'AI and ML': ['PyTorch','TensorFlow','Scikit-learn','YOLOv8','LLM integration (Llama)','Computer Vision','Differential Privacy','Responsible AI'],
    'Frameworks': ['FastAPI','Streamlit','Android Jetpack Compose','REST API integration'],
    'Cloud and Data': ['AWS (S3, EC2)','Terraform','Ansible','MySQL','MongoDB','Firebase'],
    'Practices': ['Git / GitHub','Agile / Scrum','Kanban']
  };
  const renderSkills = () => {
    $('#skCols').innerHTML = Object.entries(SKILLS).map(([k, v]) =>
      `<div class="sk-cat"><div class="sk-h"><h4>${k}</h4><span>${v.length}</span></div><div class="sk-chips">${v.map(s => `<span class="tk">${s}</span>`).join('')}</div></div>`).join('');
  };

  const modal = $('#modal');
  const openModal = ({ kick, letter, title, text, tags = [], actions = [] }) => {
    $('#mMedia').innerHTML = `<span>${letter || ''}</span>`;
    $('#mKick').textContent = kick || ''; $('#mTitle').textContent = title || ''; $('#mText').innerHTML = text || '';
    $('#mTags').innerHTML = tags.map(t => `<span class="ptag">${t}</span>`).join('');
    $('#mActions').innerHTML = actions.map(a =>
      `<a class="${a.primary ? 'm-primary' : 'm-ghost'}" href="${a.href}" ${a.edit ? `data-edit="${a.edit}"` : ''} target="_blank" rel="noopener">${a.icon || ''}${a.label}</a>`).join('');
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
  };
  const closeModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); };
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  
  const cform = $('#cform'), fstatus = $('#fstatus'), sendBtn = $('#sendBtn');
  cform.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!cform.checkValidity()) { cform.reportValidity(); return; }
    sendBtn.disabled = true; sendBtn.textContent = 'Sending...'; fstatus.className = 'fstatus'; fstatus.textContent = '';
    try {
      const r = await fetch('https://formsubmit.co/ajax/adityasatyanarayanan@gmail.com', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ name: cform.name.value, email: cform.email.value, message: cform.message.value, _subject: 'Portfolio message from ' + cform.name.value, _replyto: cform.email.value, _captcha: 'false', _template: 'table' })
      });
      const d = await r.json();
      if (!r.ok || String(d.success) !== 'true') throw new Error('send failed');
      cform.reset(); fstatus.className = 'fstatus ok'; fstatus.textContent = 'Message sent. Thank you, I will reply soon.';
    } catch (err) {
      fstatus.className = 'fstatus err'; fstatus.textContent = 'Could not send right now. Please copy my email above and write to me directly.';
    }
    sendBtn.disabled = false; sendBtn.textContent = 'Send message';
  });
  const copyText = async (txt) => {
    try { await navigator.clipboard.writeText(txt); }
    catch (err) { const t = document.createElement('textarea'); t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  };
  $$('[data-copy]').forEach(el => el.addEventListener('click', async () => {
    await copyText(el.dataset.copy);
    const btn = el.closest('.crow').querySelector('.copy');
    btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1600);
  }));

  
  if (fine && !reduce) {
    addEventListener('mousemove', (e) => {
      const ox = e.clientX / innerWidth - .5, oy = e.clientY / innerHeight - .5;
      root.style.setProperty('--px', (ox * 18).toFixed(1) + 'px');
      root.style.setProperty('--py', (oy * 18).toFixed(1) + 'px');
      mouse.x = e.clientX; mouse.y = e.clientY;
    });
  }

  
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

  
  setTheme(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark'));
  renderProjects(); renderExperience(); renderSkills();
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
