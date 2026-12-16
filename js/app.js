import { Stage, KIND_LABEL, normFlow } from './engine.js';
import { MODULES, LEVELS, ALL_LESSONS, findLesson, findModule } from './curriculum.js';
import { CHEATSHEET } from './cheatsheet.js';

/* ---------- small helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inline = (s) => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/_(.+?)_/g, '<em>$1</em>');
export function md(s) {
  if (!s) return '';
  return s.trim().split(/\n\s*\n/).map((block) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.every((l) => /^[-•] /.test(l))) return '<ul>' + lines.map((l) => '<li>' + inline(l.slice(2)) + '</li>').join('') + '</ul>';
    if (lines.every((l) => /^\d+\. /.test(l))) return '<ol>' + lines.map((l) => '<li>' + inline(l.replace(/^\d+\. /, '')) + '</li>').join('') + '</ol>';
    return '<p>' + inline(lines.join(' ')) + '</p>';
  }).join('');
}

/* ---------- storage (best effort) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('sdl:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('sdl:' + k, JSON.stringify(v)); } catch { /* ignore */ } },
};
let progress = store.get('progress', {});
let quizBest = store.get('quiz', {});
const isDone = (id) => !!progress[id];
function markDone(id) { if (!progress[id]) { progress[id] = Date.now(); store.set('progress', progress); updateHeaderProgress(); } }

/* ---------- theme ---------- */
const root = document.documentElement;
const THEMES = ['beige', 'white', 'dark'];
function setTheme(t) {
  root.dataset.theme = THEMES.includes(t) ? t : 'beige';
  document.querySelectorAll('[data-theme-opt]').forEach((b) => { const on = b.dataset.themeOpt === root.dataset.theme; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
}
setTheme(store.get('theme', 'beige'));
const themeMenu = $('#themeMenu');
$('#themeBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  const open = themeMenu.classList.toggle('open');
  $('#themeBtn').setAttribute('aria-expanded', open);
});
themeMenu.addEventListener('click', (e) => {
  const b = e.target.closest('[data-theme-opt]');
  if (!b) return;
  setTheme(b.dataset.themeOpt);
  store.set('theme', root.dataset.theme);
  themeMenu.classList.remove('open');
});
addEventListener('click', (e) => { if (!e.target.closest('.themepick')) themeMenu.classList.remove('open'); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') themeMenu.classList.remove('open'); });
function updateHeaderProgress() {
  const n = ALL_LESSONS.filter((l) => isDone(l.id)).length;
  $('#hdrProgress').textContent = `${n}/${ALL_LESSONS.length}`;
  $('#hdrBar').style.width = (100 * n / ALL_LESSONS.length).toFixed(1) + '%';
}

/* ---------- router ---------- */
let current = null; // active cleanup
function route() {
  if (current && current.destroy) current.destroy();
  current = null;
  const h = location.hash.replace(/^#\/?/, '');
  const [page, a, b] = h.split('/');
  document.querySelectorAll('.nav a').forEach((x) => x.classList.toggle('on', x.dataset.page === (page || 'home')));
  window.scrollTo(0, 0);
  if (page === 'l' && a) current = lessonView(a, parseInt(b || '1', 10) - 1);
  else if (page === 'quiz' && a) current = quizView(a);
  else if (page === 'quizzes') quizzesView();
  else if (page === 'cheatsheet') cheatView();
  else homeView();
}
addEventListener('hashchange', route);

/* ---------- home ---------- */
function nextLesson() { return ALL_LESSONS.find((l) => !isDone(l.id)) || ALL_LESSONS[0]; }
function homeView() {
  document.title = 'System Design Lab — learn by watching systems run';
  const nl = nextLesson();
  const done = ALL_LESSONS.filter((l) => isDone(l.id)).length;
  const labs = ALL_LESSONS.filter((l) => l.steps.some((s) => s.lab)).length;
  view.innerHTML = `
  <section class="hero">
    <div class="hero-text">
      <div class="eyebrow">Interactive course · ${MODULES.length} modules · ${ALL_LESSONS.length} lessons</div>
      <h1>Learn system design by <span class="hl">watching systems run</span>.</h1>
      <p class="lead">Every idea is a living diagram. Step through it, watch requests flow, break things on purpose, and drag the sliders to see what changes. From your first server to multi-region, staff-level designs.</p>
      <div class="cta">
        <a class="btn primary" href="#/l/${nl.id}">${done ? 'Continue' : 'Start learning'}: ${esc(nl.title)} →</a>
        <a class="btn" href="#/cheatsheet">Cheatsheet</a>
      </div>
      <div class="stats">
        <div><b>${ALL_LESSONS.length}</b><span>lessons</span></div>
        <div><b>${labs}</b><span>hands-on labs</span></div>
        <div><b>${MODULES.reduce((a, m) => a + (m.quiz?.length || 0), 0)}</b><span>quiz questions</span></div>
        <div><b>${done}</b><span>completed</span></div>
      </div>
    </div>
    <div class="hero-art"><svg id="heroStage" class="stage"></svg></div>
  </section>
  <section class="how">
    <div><span class="num">1</span><h3>Step through</h3><p>Each lesson is a short sequence of steps on one diagram. Use ← → or the buttons.</p></div>
    <div><span class="num">2</span><h3>Watch it move</h3><p>Dots are requests, responses, writes and failures moving through the system in real time.</p></div>
    <div><span class="num">3</span><h3>Play in the lab</h3><p>Steps marked <span class="tag labtag">LAB</span> have controls. Change the numbers and the diagram reacts.</p></div>
  </section>
  ${LEVELS.map((lv) => `
    <section class="level lv-${lv.id}" id="level-${lv.id}">
      <div class="level-head"><span class="lvl-pill">${esc(lv.name)}</span><h2>${esc(lv.title)}</h2><p>${esc(lv.blurb)}</p></div>
      <div class="modgrid">
        ${MODULES.filter((m) => m.level === lv.id).map(moduleCard).join('')}
      </div>
    </section>`).join('')}
  <footer class="foot">Built as an open learning resource. Progress is saved in this browser only.</footer>`;
  // tiny hero animation
  const st = new Stage($('#heroStage'));
  st.render({
    nodes: {
      u: { t: 'users', x: 12, y: 50, label: 'Users', sub: '1M / day' },
      lb: { t: 'lb', x: 36, y: 50, label: 'Load balancer' },
      a: { t: 'server', x: 62, y: 22, label: 'App 1' },
      b: { t: 'server', x: 62, y: 50, label: 'App 2' },
      c: { t: 'server', x: 62, y: 78, label: 'App 3', st: 'down' },
      ca: { t: 'cache', x: 88, y: 30, label: 'Cache', sub: 'hit 92%' },
      db: { t: 'db', x: 88, y: 70, label: 'Database' },
    },
    show: ['u', 'lb', 'a', 'b', 'c', 'ca', 'db'], set: {}, state: {}, notes: [],
    flows: [['u', 'lb', 'req', { rate: 2.2 }], ['lb', 'a', 'req'], ['lb', 'b', 'req'], ['lb', 'c', 'fail', { rate: 0.4 }], ['a', 'ca', 'hit'], ['b', 'ca', 'hit'], ['b', 'db', 'miss', { rate: 0.4 }], ['lb', 'u', 'res', { rate: 2 }]],
  });
  current = { destroy: () => st.destroy() };
}
function moduleCard(m) {
  const d = m.lessons.filter((l) => isDone(l.id)).length;
  return `<article class="mod">
    <div class="mod-top"><span class="mod-num">${esc(m.code)}</span><span class="mod-prog">${d}/${m.lessons.length}</span></div>
    <h3>${esc(m.title)}</h3>
    <p>${esc(m.blurb)}</p>
    <ol class="lessons">
      ${m.lessons.map((l) => `<li class="${isDone(l.id) ? 'done' : ''}"><a href="#/l/${l.id}"><span class="chk">${isDone(l.id) ? '✓' : ''}</span><span class="lt">${esc(l.title)}</span><span class="lm">${l.mins}m${l.steps.some((s) => s.lab) ? ' · lab' : ''}</span></a></li>`).join('')}
    </ol>
    ${m.quiz?.length ? `<a class="mod-quiz" href="#/quiz/${m.id}">Quiz · ${m.quiz.length} questions${quizBest[m.id] != null ? ` · best ${quizBest[m.id]}/${m.quiz.length}` : ''} →</a>` : ''}
  </article>`;
}

/* ---------- lesson ---------- */
function resolveSteps(L) {
  const out = [];
  let prev = { show: [], edges: [], flows: [], state: {}, set: {}, m: {}, notes: [] };
  for (const s of L.steps) {
    let show = s.show ? [...s.show] : [...prev.show];
    if (s.add) for (const id of s.add) if (!show.includes(id)) show.push(id);
    if (s.hide) show = show.filter((id) => !s.hide.includes(id));
    const set = { ...prev.set };
    if (s.set) for (const k in s.set) set[k] = s.set[k] === null ? undefined : { ...(prev.set[k] || {}), ...s.set[k] };
    const r = {
      show, set,
      edges: s.edges ?? prev.edges,
      flows: s.flows ?? prev.flows,
      state: s.state ?? prev.state,
      m: { ...prev.m, ...(s.m || {}) },
      notes: s.notes ?? prev.notes,
      nodes: L.nodes,
    };
    out.push(r);
    prev = r;
  }
  return out;
}
function applyPatch(base, p) {
  if (!p) return base;
  const r = { ...base, nodes: { ...base.nodes, ...(p.nodes || {}) } };
  if (p.show) r.show = p.show;
  if (p.add) r.show = [...r.show, ...p.add.filter((x) => !r.show.includes(x))];
  if (p.hide) r.show = r.show.filter((x) => !p.hide.includes(x));
  if (p.state) r.state = { ...base.state, ...p.state };
  if (p.set) { r.set = { ...base.set }; for (const k in p.set) r.set[k] = { ...(base.set[k] || {}), ...p.set[k] }; }
  if (p.flows) r.flows = p.flows;
  if (p.addFlows) r.flows = [...r.flows, ...p.addFlows];
  if (p.edges) r.edges = p.edges;
  if (p.notes) r.notes = p.notes;
  if (p.m) r.m = { ...base.m, ...p.m };
  return r;
}

function lessonView(id, stepIdx) {
  const found = findLesson(id);
  if (!found) { homeView(); return null; }
  const { lesson: L, module: M, index: li } = found;
  document.title = `${L.title} — System Design Lab`;
  const steps = resolveSteps(L);
  let i = Math.max(0, Math.min(steps.length - 1, isNaN(stepIdx) ? 0 : stepIdx));
  const labVals = new Map();
  const flat = ALL_LESSONS.findIndex((x) => x.id === L.id);
  const next = ALL_LESSONS[flat + 1];

  view.innerHTML = `
  <div class="lesson">
    <div class="lmain">
      <div class="crumb"><a href="#/">${esc(M.code)} · ${esc(M.title)}</a> <span>/ Lesson ${li + 1} of ${M.lessons.length}</span></div>
      <div class="lhead">
        <h1>${esc(L.title)}</h1>
        <div class="chips"><span class="chip">${L.mins} min</span><span class="chip lv lv-${M.level}">${esc(L.level || LEVELS.find((x) => x.id === M.level).name)}</span><span class="chip">${steps.length} steps</span></div>
      </div>
      <p class="lsum">${esc(L.summary)}</p>
      <div class="stagecard">
        <div class="metrics" id="metrics"></div>
        <div class="stagewrap">
          <svg class="stage" id="stage" role="img" aria-label="Animated diagram for ${esc(L.title)}"></svg>
        </div>
        <div class="stagefoot">
          <div class="legend" id="legend"></div>
          <div class="stagectl">
            <button class="icon-btn" id="replay" title="Replay this step (R)">↻</button>
            <button class="icon-btn" id="pause" title="Pause traffic (Space)">❚❚</button>
            <select id="speed" title="Animation speed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
          </div>
        </div>
      </div>
      <div class="timeline">
        <div class="tl-head"><span>In this lesson</span><span id="tlCount"></span></div>
        <ol id="dots"></ol>
      </div>
    </div>
    <aside class="lside">
      <div class="panel" id="panel"></div>
      <div class="learn${isDone(L.id) ? ' done' : ''}" id="learnBox">
        <div class="learn-h">You’ll learn</div>
        <ul>${(L.learn || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
    </aside>
  </div>`;

  const stage = new Stage($('#stage'));
  const panel = $('#panel');

  function stateFor(idx) {
    const s = L.steps[idx];
    let st = steps[idx];
    const lab = s.lab === true ? L.lab : s.lab;
    let out = '';
    if (lab) {
      if (!labVals.has(lab)) labVals.set(lab, Object.fromEntries((lab.controls || []).map((c) => [c.id, c.value ?? (c.type === 'select' ? c.options[0][0] : c.type === 'button' ? 0 : c.min)])));
      const v = labVals.get(lab);
      let p = null;
      try { p = lab.run ? lab.run(v, st) : null; } catch (e) { console.error(e); }
      st = applyPatch(st, p);
      out = p?.out || '';
    }
    return { st, lab, out };
  }

  function renderMetrics(st) {
    $('#metrics').innerHTML = (L.metrics || []).map((m) => {
      let v = st.m[m.id];
      let cls = '';
      if (Array.isArray(v)) { cls = v[1]; v = v[0]; }
      return `<div class="metric ${cls}"><div class="mlabel">${esc(m.label)}</div><div class="mval">${v == null ? '—' : esc(v)}</div></div>`;
    }).join('');
    $('#metrics').style.display = (L.metrics || []).length ? '' : 'none';
  }
  function renderLegend(st) {
    const kinds = [...new Set((st.flows || []).map((f) => normFlow(f).kind))];
    const lbl = { ...KIND_LABEL, ...(L.legend || {}) };
    $('#legend').innerHTML = kinds.map((k) => `<span><i class="lg k-${k}"></i>${esc(lbl[k] || k)}</span>`).join('');
  }

  function draw({ reset = false } = {}) {
    const { st, out } = stateFor(i);
    stage.render(st, { resetPackets: reset });
    renderMetrics(st);
    renderLegend(st);
    const o = $('#labout');
    if (o) o.innerHTML = out;
  }

  function renderPanel() {
    const s = L.steps[i];
    const { lab, out } = stateFor(i);
    const last = i === steps.length - 1;
    panel.innerHTML = `
      <div class="p-top"><span>Step ${i + 1} / ${steps.length}</span>${s.tag && !(lab && /^lab$/i.test(s.tag)) ? `<span class="tag">${esc(s.tag)}</span>` : ''}${lab ? '<span class="tag labtag">LAB</span>' : ''}</div>
      <h2>${esc(s.title)}</h2>
      <div class="ptext">${md(s.text)}</div>
      ${s.key ? `<div class="keyidea"><div class="kh">Key idea</div>${md(s.key)}</div>` : ''}
      ${lab ? `<div class="lab"><div class="lab-h">${esc(lab.title || 'Try it')}</div>${(lab.controls || []).map(ctlHtml).join('')}<div class="labout" id="labout">${out}</div></div>` : ''}
      <div class="pnav">
        <button class="btn" id="back" ${i === 0 ? 'disabled' : ''}>← Back</button>
        ${last
          ? (next ? `<a class="btn primary" href="#/l/${next.id}">Next lesson: ${esc(next.title)} →</a>` : `<a class="btn primary" href="#/">Finish 🎉</a>`)
          : `<button class="btn primary" id="fwd">Next: ${esc(L.steps[i + 1].title)} →</button>`}
      </div>
      ${last && M.quiz?.length && li === M.lessons.length - 1 ? `<a class="quizcta" href="#/quiz/${M.id}">You finished ${esc(M.title)}. Take the quiz (${M.quiz.length} questions) →</a>` : ''}
      <div class="kbd"><kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>`;
    $('#back')?.addEventListener('click', () => go(i - 1));
    $('#fwd')?.addEventListener('click', () => go(i + 1));
    if (lab) bindLab(lab);
  }

  function ctlHtml(c) {
    const v = labVals.get(stateFor(i).lab)?.[c.id];
    if (c.type === 'select') return `<label class="ctl"><span>${esc(c.label)}</span><select data-ctl="${c.id}">${c.options.map(([val, lab]) => `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`).join('')}</select></label>`;
    if (c.type === 'button') return `<button class="btn small" data-ctl="${c.id}" data-btn="1">${esc(c.label)}</button>`;
    if (c.type === 'toggle') return `<label class="ctl tog"><input type="checkbox" data-ctl="${c.id}" ${v ? 'checked' : ''}><span>${esc(c.label)}</span></label>`;
    const f = c.fmt ? c.fmt(v) : v;
    return `<label class="ctl"><span>${esc(c.label)} <b data-out="${c.id}">${esc(f)}</b></span><input type="range" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${v}" data-ctl="${c.id}"></label>`;
  }
  function bindLab(lab) {
    const v = labVals.get(lab);
    panel.querySelectorAll('[data-ctl]').forEach((inp) => {
      const c = lab.controls.find((x) => x.id === inp.dataset.ctl);
      const handler = () => {
        if (inp.dataset.btn) v[c.id] = (v[c.id] || 0) + 1;
        else if (c.type === 'toggle') v[c.id] = inp.checked;
        else if (c.type === 'select') v[c.id] = isNaN(+inp.value) || inp.value === '' ? inp.value : +inp.value;
        else v[c.id] = +inp.value;
        const o = panel.querySelector(`[data-out="${c.id}"]`);
        if (o) o.textContent = c.fmt ? c.fmt(v[c.id]) : v[c.id];
        draw();
      };
      inp.addEventListener(inp.dataset.btn ? 'click' : 'input', handler);
    });
  }

  function renderDots() {
    $('#tlCount').textContent = `Step ${i + 1} of ${steps.length}`;
    $('#dots').innerHTML = L.steps.map((s, k) => `<li class="${k === i ? 'on' : k < i ? 'past' : ''}"><button data-k="${k}" title="${esc(s.title)}"><span>${k + 1}</span>${k === i ? `<em>${esc(s.title)}</em>` : ''}</button></li>`).join('');
    $('#dots').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => go(+b.dataset.k)));
  }

  function go(k) {
    if (k < 0 || k >= steps.length) return;
    i = k;
    history.replaceState(null, '', `#/l/${L.id}/${i + 1}`);
    renderPanel();
    renderDots();
    draw({ reset: true });
    if (i === steps.length - 1) { markDone(L.id); $('#learnBox')?.classList.add('done'); }
  }

  $('#replay').addEventListener('click', () => stage.replay());
  $('#pause').addEventListener('click', () => { stage.paused = !stage.paused; $('#pause').textContent = stage.paused ? '▶' : '❚❚'; });
  $('#speed').addEventListener('change', (e) => { stage.speed = +e.target.value; });
  const onKey = (e) => {
    if (e.target.closest('input,select,textarea') || $('#search').open) return;
    if (e.key === 'ArrowRight') go(i + 1);
    else if (e.key === 'ArrowLeft') go(i - 1);
    else if (e.key === 'r' || e.key === 'R') stage.replay();
    else if (e.key === ' ') { e.preventDefault(); $('#pause').click(); }
  };
  addEventListener('keydown', onKey);
  go(i);
  return { destroy() { stage.destroy(); removeEventListener('keydown', onKey); } };
}

/* ---------- quizzes ---------- */
function quizzesView() {
  document.title = 'Quizzes — System Design Lab';
  view.innerHTML = `<section class="page"><h1>Quizzes</h1><p class="lead">A short quiz for each module, with the reason behind every answer.</p>
  <div class="qlist">${MODULES.filter((m) => m.quiz?.length).map((m) => `<a class="qitem lv-${m.level}" href="#/quiz/${m.id}"><span class="mod-num">${esc(m.code)}</span><b>${esc(m.title)}</b><span>${m.quiz.length} questions${quizBest[m.id] != null ? ` · best ${quizBest[m.id]}/${m.quiz.length}` : ''}</span></a>`).join('')}</div></section>`;
}
function quizView(mid) {
  const M = findModule(mid);
  if (!M || !M.quiz) { quizzesView(); return null; }
  document.title = `Quiz: ${M.title} — System Design Lab`;
  let q = 0, score = 0, picked = null;
  const render = () => {
    if (q >= M.quiz.length) {
      if (quizBest[M.id] == null || score > quizBest[M.id]) { quizBest[M.id] = score; store.set('quiz', quizBest); }
      view.innerHTML = `<section class="page quiz"><div class="quiz-top"><a href="#/quizzes">← All quizzes</a><button class="btn" id="restart">↺ Làm lại từ đầu</button></div>
      <div class="qcard done"><h1>${score} / ${M.quiz.length}</h1><p>${score === M.quiz.length ? 'Perfect. You know this module.' : score >= M.quiz.length * 0.7 ? 'Solid. Review the ones you missed.' : 'Worth another pass through the lessons.'}</p>
      <div class="cta"><button class="btn primary" id="restart2">↺ Làm lại từ đầu</button><a class="btn" href="#/l/${M.lessons[0].id}">Review lessons</a></div></div></section>`;
      $('#restart').onclick = $('#restart2').onclick = () => { q = 0; score = 0; picked = null; render(); };
      return;
    }
    const Q = M.quiz[q];
    view.innerHTML = `<section class="page quiz">
      <div class="quiz-top"><a href="#/quizzes">← All quizzes</a><span>${esc(M.code)} · ${esc(M.title)}</span><button class="btn" id="restart">↺ Làm lại từ đầu</button></div>
      <div class="qbar"><i style="width:${(100 * q / M.quiz.length).toFixed(0)}%"></i></div>
      <div class="qcard">
        <div class="qnum">Question ${q + 1} of ${M.quiz.length} · score ${score}</div>
        <h2>${md(Q.q)}</h2>
        <div class="opts">${Q.o.map((o, k) => `<button class="opt ${picked != null ? (k === Q.a ? 'right' : k === picked ? 'wrong' : 'dim') : ''}" data-k="${k}" ${picked != null ? 'disabled' : ''}>${inline(esc(o))}</button>`).join('')}</div>
        ${picked != null ? `<div class="expl ${picked === Q.a ? 'ok' : 'no'}"><b>${picked === Q.a ? 'Correct.' : 'Not quite.'}</b> ${md(Q.e)}</div><div class="cta"><button class="btn primary" id="nextq">${q + 1 < M.quiz.length ? 'Next question →' : 'See score →'}</button></div>` : ''}
      </div></section>`;
    $('#restart').onclick = () => { q = 0; score = 0; picked = null; render(); };
    view.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => { picked = +b.dataset.k; if (picked === Q.a) score++; render(); }));
    $('#nextq')?.addEventListener('click', () => { q++; picked = null; render(); });
  };
  render();
  return null;
}

/* ---------- cheatsheet ---------- */
function cheatView() {
  document.title = 'Cheatsheet — System Design Lab';
  view.innerHTML = `<section class="page cheat"><h1>Cheatsheet</h1><p class="lead">The numbers, choices and checklists from the course on one page.</p>
  ${CHEATSHEET.map((sec) => `<div class="csec"><h2>${esc(sec.title)}</h2>${sec.note ? `<p class="muted">${esc(sec.note)}</p>` : ''}
    ${sec.rows ? `<table><thead><tr>${sec.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${sec.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(esc(c))}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
    ${sec.list ? `<ul>${sec.list.map((x) => `<li>${inline(esc(x))}</li>`).join('')}</ul>` : ''}
    ${sec.lesson ? `<a class="cslink" href="#/l/${sec.lesson}">See it in motion →</a>` : ''}</div>`).join('')}</section>`;
}

/* ---------- search ---------- */
const dlg = $('#search');
const sInput = $('#sInput');
const sRes = $('#sRes');
function openSearch() { dlg.showModal(); sInput.value = ''; doSearch(''); sInput.focus(); }
function doSearch(qs) {
  const q = qs.trim().toLowerCase();
  const items = ALL_LESSONS.map((l) => {
    const m = findLesson(l.id).module;
    const hay = (l.title + ' ' + l.summary + ' ' + (l.learn || []).join(' ') + ' ' + m.title + ' ' + l.steps.map((s) => s.title).join(' ')).toLowerCase();
    const score = !q ? 1 : q.split(/\s+/).every((w) => hay.includes(w)) ? (l.title.toLowerCase().includes(q) ? 3 : 1) : 0;
    return { l, m, score };
  }).filter((x) => x.score).sort((a, b) => b.score - a.score).slice(0, 12);
  sRes.innerHTML = items.length ? items.map((x, k) => `<a href="#/l/${x.l.id}" class="${k === 0 ? 'sel' : ''}"><b>${esc(x.l.title)}</b><span>${esc(x.m.code)} · ${esc(x.m.title)}</span></a>`).join('') : '<div class="muted pad">No lessons match.</div>';
}
sInput.addEventListener('input', () => doSearch(sInput.value));
sInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const a = sRes.querySelector('a'); if (a) { location.hash = a.getAttribute('href'); dlg.close(); } } });
sRes.addEventListener('click', (e) => { if (e.target.closest('a')) dlg.close(); });
$('#searchBtn').addEventListener('click', openSearch);
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  else if (e.key === '/' && !e.target.closest('input,select,textarea')) { e.preventDefault(); openSearch(); }
});

updateHeaderProgress();
route();
