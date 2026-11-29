/* Interactive CS-499 portfolio. Static-site demonstrations only: no backend calls or tokens. */
(() => {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.documentElement.classList.add('js-enabled');

  // Scroll reading progress, sticky navigation, and top action.
  const progress = $('#reading-progress');
  const header = $('#site-header');
  const topButton = $('.back-to-top');
  let scrollQueued = false;
  function updateScroll() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (progress) progress.style.width = `${Math.max(0, Math.min(100, ratio * 100))}%`;
    header?.classList.toggle('scrolled', window.scrollY > 20);
    topButton?.classList.toggle('is-visible', window.scrollY > 700);
    scrollQueued = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollQueued) { window.requestAnimationFrame(updateScroll); scrollQueued = true; }
  }, { passive: true });
  updateScroll();
  topButton?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? 'instant' : 'smooth' }));

  // Motion is progressive enhancement: content stays visible without JS.
  const revealElements = $$('.reveal');
  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    revealElements.forEach(el => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -5% 0px', threshold: 0.06 });
    revealElements.forEach(el => revealObserver.observe(el));
  }

  // Toggle the portfolio's alternate, brighter reading palette.
  const themeToggle = $('.theme-toggle');
  try {
    const theme = window.localStorage.getItem('cs499-portfolio-theme');
    if (theme === 'light') document.documentElement.dataset.theme = 'light';
  } catch (_) { /* Optional preference storage unavailable. */ }
  function updateThemeLabel() {
    const light = document.documentElement.dataset.theme === 'light';
    if (themeToggle) themeToggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  }
  updateThemeLabel();
  themeToggle?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    updateThemeLabel();
    try { window.localStorage.setItem('cs499-portfolio-theme', next); } catch (_) {}
  });

  // Small-screen navigation menu.
  const mobileButton = $('.mobile-menu-toggle');
  const mobileNav = $('#mobile-nav');
  function closeMobile() {
    if (!mobileNav || !mobileButton) return;
    mobileNav.hidden = true;
    mobileButton.setAttribute('aria-expanded', 'false');
    mobileButton.setAttribute('aria-label', 'Open menu');
  }
  mobileButton?.addEventListener('click', () => {
    mobileNav.hidden = !mobileNav.hidden;
    const expanded = !mobileNav.hidden;
    mobileButton.setAttribute('aria-expanded', String(expanded));
    mobileButton.setAttribute('aria-label', expanded ? 'Close menu' : 'Open menu');
  });
  $$('#mobile-nav a').forEach(link => link.addEventListener('click', closeMobile));
  window.addEventListener('resize', () => { if (window.innerWidth > 930) closeMobile(); });

  // Keyboard-first command navigation. Press Ctrl+K (or / when not in an input).
  const commandOverlay = $('#command-overlay');
  const commandInput = $('#command-search');
  const commandResults = $('#command-results');
  let previousFocus = null;
  let highlighted = 0;
  const navItems = [
    { title: 'Professional self-assessment', detail: 'Introduction', href: 'index.html#self-assessment' },
    { title: 'Code review video', detail: 'Milestone One', href: 'index.html#code-review' },
    { title: 'All enhancements', detail: 'Project overview', href: 'index.html#enhancements' },
    { title: 'RBAC security enhancement', detail: 'Software Engineering', href: 'enhancement-one.html' },
    { title: 'Recommendation algorithm', detail: 'Algorithms & Data Structures', href: 'enhancement-two.html' },
    { title: 'MongoDB analytics', detail: 'Databases', href: 'enhancement-three.html' },
    { title: 'Five course outcomes', detail: 'Rubric mapping', href: 'index.html#outcomes' },
    { title: 'Original application source', detail: 'GitHub', href: 'https://github.com/hurehman12/cs465-fullstack/tree/module7' },
    { title: 'Final enhanced source', detail: 'GitHub', href: 'https://github.com/hurehman12/cs465-fullstack/tree/cs499-enhancement3-database-reporting' }
  ];
  function commandMatches() {
    const text = (commandInput?.value || '').toLowerCase().trim();
    return navItems.filter(item => `${item.title} ${item.detail}`.toLowerCase().includes(text));
  }
  function drawCommands() {
    if (!commandResults) return;
    commandResults.textContent = '';
    const options = commandMatches();
    if (!options.length) {
      const empty = document.createElement('p');
      empty.className = 'command-empty';
      empty.textContent = 'No matching section found.';
      commandResults.appendChild(empty);
      return;
    }
    if (highlighted >= options.length) highlighted = 0;
    options.forEach((item, index) => {
      const a = document.createElement('a');
      a.className = `command-result${index === highlighted ? ' is-current' : ''}`;
      a.href = item.href;
      const span = document.createElement('span');
      span.textContent = item.title;
      const small = document.createElement('small');
      small.textContent = item.detail;
      a.append(span, small);
      a.addEventListener('click', () => closeCommand());
      commandResults.appendChild(a);
    });
  }
  function openCommand() {
    if (!commandOverlay) return;
    previousFocus = document.activeElement;
    commandOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    if (commandInput) commandInput.value = '';
    highlighted = 0;
    drawCommands();
    commandInput?.focus();
  }
  function closeCommand() {
    if (!commandOverlay) return;
    commandOverlay.hidden = true;
    document.body.style.overflow = '';
    previousFocus?.focus?.();
  }
  $$('[data-open-command]').forEach(b => b.addEventListener('click', openCommand));
  $$('[data-close-command]').forEach(b => b.addEventListener('click', closeCommand));
  commandInput?.addEventListener('input', () => { highlighted = 0; drawCommands(); });
  document.addEventListener('keydown', event => {
    const tag = (event.target?.tagName || '').toLowerCase();
    const typing = ['input', 'textarea', 'select'].includes(tag) || event.target?.isContentEditable;
    if ((event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) || (event.key === '/' && !typing && commandOverlay?.hidden)) {
      event.preventDefault(); openCommand(); return;
    }
    if (!commandOverlay || commandOverlay.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeCommand(); }
    const count = commandMatches().length;
    if (!count) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      highlighted = (highlighted + (event.key === 'ArrowDown' ? 1 : -1) + count) % count;
      drawCommands();
    } else if (event.key === 'Enter' && document.activeElement === commandInput) {
      event.preventDefault();
      const target = commandMatches()[highlighted];
      if (target) { closeCommand(); window.location.href = target.href; }
    }
    // Keep keyboard focus within the active dialog.
    if (event.key === 'Tab') {
      const items = Array.from(commandOverlay.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]'));
      const focusable = items.filter(el => el.getClientRects().length);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (first && last && event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (first && last && !event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  // Homepage: tabbed hero preview, an explanation for each enhancement.
  const heroTabs = $$('.preview-tab');
  const labels = {
    security: ['security', 'JWT authorization · 6 passing tests'],
    algorithm: ['algorithm', 'Weighted scoring · top-k min-heap'],
    database: ['database', 'Indexed resort lookups · 9 passing tests']
  };
  function setHeroPreview(next) {
    heroTabs.forEach(b => {
      const active = b.dataset.preview === next;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
      const panel = $(`#preview-panel-${b.dataset.preview}`);
      if (panel) { panel.hidden = !active; panel.classList.toggle('is-active', active); }
    });
    if ($('#window-current-label')) $('#window-current-label').textContent = labels[next][0];
    if ($('#preview-caption')) $('#preview-caption').textContent = labels[next][1];
  }
  heroTabs.forEach(b => b.addEventListener('click', () => setHeroPreview(b.dataset.preview)));
  if (heroTabs.length) {
    const order = ['security', 'algorithm', 'database'];
    let autoIndex = 0;
    let paused = false;
    heroTabs.forEach(b => b.addEventListener('click', () => { paused = true; }));
    const preview = $('.hero-visual');
    preview?.addEventListener('mouseenter', () => { paused = true; });
    preview?.addEventListener('focusin', () => { paused = true; });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !prefersReducedMotion.matches) paused = false; });
    if (!prefersReducedMotion.matches) {
      window.setInterval(() => {
        if (!paused && !document.hidden) { autoIndex = (autoIndex + 1) % order.length; setHeroPreview(order[autoIndex]); }
      }, 7400);
    }
  }

  // Homepage: five course outcomes switchable in place.
  const outcomes = {
    '1': ['OUTCOME 01 / COLLABORATION', 'Better decisions through shared context.', 'The Resort Analytics dashboard consolidates travel information into a report that can support conversations and shared decisions. My ServiceNow leadership experience includes translating requirements into implementation plans.', 'See database enhancement', 'enhancement-three.html'],
    '2': ['OUTCOME 02 / COMMUNICATION', 'Make complex ideas understandable.', 'The code-review presentation, three reflective narratives, and this navigable portfolio adapt technical explanations to instructors, engineering peers, managers, and potential employers.', 'Watch the code review', 'index.html#code-review'],
    '3': ['OUTCOME 03 / ALGORITHMS', 'Choose approaches deliberately.', 'Weighted scoring, a custom min-heap, deterministic tie-breaking, and direct performance comparisons demonstrate algorithmic design decisions and measurable trade-offs.', 'Explore recommendation algorithm', 'enhancement-two.html'],
    '4': ['OUTCOME 04 / IMPLEMENTATION', 'Bring the pieces together.', 'The full-stack application combines MongoDB, Express APIs, Angular, Handlebars, JWT authorization, and automated tests to deliver cohesive functionality.', 'Review full-stack enhancement', 'enhancement-three.html'],
    '5': ['OUTCOME 05 / SECURITY', 'Protect the system at every layer.', 'Backend RBAC prevents unauthorized mutations even when UI controls are bypassed. The administrative reporting API and Angular route guard add defense across layers.', 'Explore RBAC security', 'enhancement-one.html']
  };
  $$('.outcome-tab').forEach(b => b.addEventListener('click', () => {
    const item = outcomes[b.dataset.outcome];
    if (!item) return;
    $$('.outcome-tab').forEach(x => { const chosen = x === b; x.classList.toggle('is-active', chosen); x.setAttribute('aria-selected', String(chosen)); });
    if ($('#outcome-label')) $('#outcome-label').textContent = item[0];
    if ($('#outcome-title')) $('#outcome-title').textContent = item[1];
    if ($('#outcome-description')) $('#outcome-description').textContent = item[2];
    if ($('#outcome-link')) {
      const a = $('#outcome-link'); a.href = item[4];
      a.replaceChildren(document.createTextNode(item[3] + ' '));
      const arrow = document.createElement('span'); arrow.textContent = '↗'; arrow.setAttribute('aria-hidden', 'true'); a.appendChild(arrow);
    }
  }));

  // Security demonstration: same permission rules as the implemented API, plus report access.
  const access = {
    admin: { name:'Administrator', flags:[true,true,true,true,true,true], code:'HTTP 200 OK', message:'All trip management actions are permitted. Resort Analytics remains restricted to this role.' },
    editor: { name:'Editor', flags:[true,true,true,false,false,false], code:'HTTP 403 FORBIDDEN', message:'Editors can view, create, and update trips, but may not delete them, register users, or access the administrative resort report.' },
    guest: { name:'Visitor', flags:[true,false,false,false,false,false], code:'HTTP 401 UNAUTHORIZED', message:'Visitors may browse public travel packages. Protected mutations and reports require authentication and appropriate authorization.' }
  };
  const permissions = ['View trips','Create a trip','Update a trip','Delete a trip','Register users','View resort analytics'];
  $$('.role-choice').forEach(button => button.addEventListener('click', () => {
    const chosen = access[button.dataset.role];
    if (!chosen) return;
    $$('.role-choice').forEach(x => { const active = x === button; x.classList.toggle('is-active', active); x.setAttribute('aria-pressed', String(active)); });
    const rows = $('#rbac-rows');
    if (rows) {
      rows.textContent = '';
      permissions.forEach((name, i) => {
        const row = document.createElement('div'); row.className = 'permission-row';
        const label = document.createElement('span'); label.textContent = name;
        const result = document.createElement('span'); result.textContent = chosen.flags[i] ? '✓ Allowed' : '× Denied'; result.className = chosen.flags[i] ? 'allow' : 'deny';
        row.append(label,result); rows.appendChild(row);
      });
    }
    if ($('#rbac-role-title')) $('#rbac-role-title').textContent = chosen.name;
    if ($('#rbac-message')) $('#rbac-message').textContent = chosen.message;
    if ($('#rbac-code')) { const el=$('#rbac-code'); el.textContent=chosen.code; el.style.color=button.dataset.role==='admin'?'#96ebd8':'#ffb7c4'; }
  }));

  // Recommendation demo: data values and weighting mirror the tested Node implementation.
  const originalTrips = [
    { code:'DAWR210315', name:"Dawson's Reef", resort:'Blue Lagoon, 4 stars', price:899,days:5 },
    { code:'GALR210214', name:'Gale Reef', resort:'Emerald Bay, 3 stars',price:799,days:5 },
    { code:'CLAR210621', name:"Claire's Reef", resort:'Coral Sands, 5 stars',price:1099,days:5 }
  ];
  const dest=$('#destination-select'), budget=$('#budget-slider'), days=$('#days-slider');
  function updateRecommendations() {
    if (!dest || !budget || !days) return;
    const target=dest.value.trim().toLowerCase(); const maxBudget=Number(budget.value); const duration=Number(days.value);
    if ($('#budget-value')) $('#budget-value').textContent='$'+maxBudget.toLocaleString('en-US');
    if ($('#days-value')) $('#days-value').textContent=duration+(duration===1?' day':' days');
    const scores=originalTrips.map(trip=>{
      let score=0;
      if (target && trip.resort.toLowerCase().includes(target)) score+=50;
      if (maxBudget>0 && trip.price<=maxBudget) score+=30;
      if (duration>0) score+=20*Math.max(0,1-Math.abs(trip.days-duration)/duration);
      return {...trip,score:Math.round(score*100)/100};
    }).sort((a,b)=>b.score-a.score||a.code.localeCompare(b.code));
    const parent=$('#algorithm-results'); if(!parent)return;
    parent.replaceChildren();
    scores.forEach((item,i)=>{
      const row=document.createElement('div');row.className='algo-result';
      const head=document.createElement('div');head.className='algo-result-header';
      const title=document.createElement('b');title.textContent=`${i+1}. ${item.name}`;
      const value=document.createElement('span');value.textContent=`${item.score.toFixed(2).replace(/\.00$/,'')} / 100`;
      head.append(title,value);
      const track=document.createElement('div');track.className='algo-meter';
      const fill=document.createElement('i');fill.style.width=`${item.score}%`;track.appendChild(fill);
      row.append(head,track);parent.appendChild(row);
    });
  }
  [dest,budget,days].forEach(input=>input?.addEventListener('input',updateRecommendations));
  updateRecommendations();

  // Database demo replays benchmark evidence, not a real database call.
  const queryStates = {
    before:{ documents:50000,bar:100,ms:28,stage:'COLLSCAN',keys:0,label:'UNINDEXED COLLECTION SCAN' },
    after:{ documents:1000,bar:2,ms:2,stage:'FETCH → IXSCAN',keys:1000,label:'INDEXED RESORT LOOKUP' }
  };
  $$('.query-choice').forEach(button=>button.addEventListener('click',()=>{
    const state=queryStates[button.dataset.query];if(!state)return;
    $$('.query-choice').forEach(x=>{const active=x===button;x.classList.toggle('is-active',active);x.setAttribute('aria-pressed',String(active));});
    if($('#db-docs'))$('#db-docs').textContent=state.documents.toLocaleString('en-US');
    if($('#db-bar'))$('#db-bar').style.width=state.bar+'%';
    if($('#db-query-code'))$('#db-query-code').textContent=`winningPlan: ${state.stage}\nindexKeysExamined: ${state.keys}\ndocumentsExamined: ${state.documents}\nexecutionTimeMillis: ${state.ms}`;
    if($('#db-query-status'))$('#db-query-status').textContent=state.label;
    if($('#db-query-ms'))$('#db-query-ms').textContent=state.ms+' ms';
  }));

  // Hero tilt is pointer-only and restrained; reduced-motion users see a stable window.
  const window3D = $('.hero-visual .product-window');
  const tiltArea = $('.hero-visual');
  if(window3D && tiltArea && window.matchMedia('(pointer:fine)').matches && !prefersReducedMotion.matches) {
    tiltArea.addEventListener('pointermove',event=>{
      const r=tiltArea.getBoundingClientRect();
      const x=((event.clientX-r.left)/r.width-.5)*8;
      const y=((event.clientY-r.top)/r.height-.5)*6;
      window3D.style.transform=`rotateY(${x-4}deg) rotateX(${-y+2}deg)`;
    });
    tiltArea.addEventListener('pointerleave',()=>{window3D.style.transform='';});
  }
})();
