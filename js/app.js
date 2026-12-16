import { Stage, KIND_LABEL, normFlow } from './engine.js';
import { MODULES, LEVELS, ALL_LESSONS, findLesson, findModule } from './curriculum.js';
import { CHEATSHEET } from './cheatsheet.js';
import { LANG, setLang, t, tag, levelWord, value, KIND_VI, isVi } from './i18n.js';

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
/* ---------- language ---------- */
function paintChrome() {
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  document.querySelectorAll('[data-lang]').forEach((b) => { const on = b.dataset.lang === LANG; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}
async function switchLang(lang) {
  await setLang(lang, { MODULES, LEVELS, CHEATSHEET });
  store.set('lang', LANG);
  paintChrome();
  route({ keepScroll: true });
}
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.lang !== LANG) switchLang(b.dataset.lang); }));

function updateHeaderProgress() {
  const n = ALL_LESSONS.filter((l) => isDone(l.id)).length;
  $('#hdrProgress').textContent = `${n}/${ALL_LESSONS.length}`;
  $('#hdrBar').style.width = (100 * n / ALL_LESSONS.length).toFixed(1) + '%';
}

/* ---------- router ---------- */
let current = null; // active cleanup
function route(opts = {}) {
  if (current && current.destroy) current.destroy();
  current = null;
  const h = location.hash.replace(/^#\/?/, '');
  const [page, a, b] = h.split('/');
  document.querySelectorAll('.nav a').forEach((x) => x.classList.toggle('on', x.dataset.page === (!page || page === 'm' ? 'home' : page)));
  if (!opts.keepScroll) window.scrollTo(0, 0);
  if (page === 'l' && a) current = lessonView(a, parseInt(b || '1', 10) - 1);
  else if (page === 'm' && a) moduleView(a);
  else if (page === 'quiz' && a) current = quizView(a);
  else if (page === 'quizzes') quizzesView();
  else if (page === 'cheatsheet') cheatView();
  else homeView();
}
addEventListener('hashchange', () => route());

/* ---------- home: a short hero + a compact index ---------- */
function nextLesson() { return ALL_LESSONS.find((l) => !isDone(l.id)) || ALL_LESSONS[0]; }
const modDone = (m) => m.lessons.filter((l) => isDone(l.id)).length;
function homeView() {
  document.title = t('tTitle');
  const nl = nextLesson();
  const done = ALL_LESSONS.filter((l) => isDone(l.id)).length;
  view.innerHTML = `
  <section class="hero">
    <div class="hero-text">
      <div class="eyebrow">${t('eyebrow', MODULES.length, ALL_LESSONS.length)}</div>
      <h1>${t('heroH1')}</h1>
      <p class="lead">${t('heroLead')}</p>
      <div class="cta">
        <a class="btn primary" href="#/l/${nl.id}">${done ? t('cont') : t('start')}: ${esc(nl.title)} →</a>
        <a class="btn" href="#/l/rate-limiting/2">${t('tryLab')}</a>
      </div>
    </div>
    <figure class="hero-art">
      <div class="hero-live"><span class="live-dot"></span>${t('live')}</div>
      <svg id="heroStage" class="stage"></svg>
      <figcaption>${t('heroCap')}</figcaption>
    </figure>
  </section>
  <section class="index">
    <div class="index-head"><h2>${t('index')}</h2><span>${t('doneOf', done, ALL_LESSONS.length)}</span></div>
    ${LEVELS.map((lv) => `
      <div class="ix-level lv-${lv.id}">
        <div class="ix-lv"><span class="lvl-pill">${esc(lv.name)}</span><b>${esc(lv.title)}</b></div>
        <ol class="ix-mods">
          ${MODULES.filter((m) => m.level === lv.id).map((m) => {
            const d = modDone(m), n = m.lessons.length;
            return `<li><a class="ix-mod${d === n ? ' all' : ''}" href="#/m/${m.id}"><span class="mod-num">${esc(m.code)}</span><span class="ix-t">${esc(m.title)}</span><span class="ix-p">${d ? `${d}/${n}` : t('nLessons', n)}</span><span class="ix-go">→</span></a></li>`;
          }).join('')}
        </ol>
      </div>`).join('')}
  </section>
  <footer class="foot">${t('foot')}</footer>`;
  // hero: the 429 rate-limit case, always running
  const st = new Stage($('#heroStage'));
  st.render({
    nodes: {
      good: { t: 'user', x: 10, y: 22, label: 'Normal users', sub: '50 req/s' },
      bot: { t: 'user', x: 10, y: 76, label: 'Runaway script', sub: '200 req/s', badge: '429', badgeCls: 'bad' },
      rl: { t: 'shield', x: 42, y: 50, label: 'Rate limiter', sub: '+10/s, burst 20' },
      b: { t: 'chip', x: 42, y: 84, label: 'tokens: 0/20', w: 150 },
      api: { t: 'server', x: 78, y: 50, label: 'API', sub: 'healthy' },
    },
    show: ['good', 'bot', 'rl', 'b', 'api'], set: {}, state: { b: 'bad' }, notes: [],
    flows: [['good', 'rl', 'req', { rate: 0.9 }], ['rl', 'api', 'req', { rate: 1.1 }], ['bot', 'rl', 'req', { rate: 4 }], ['rl', 'bot', 'fail', { rate: 3.2, failAt: 0.3 }]],
  });
  current = { destroy: () => st.destroy() };
}

/* ---------- module detail ---------- */
function moduleView(mid) {
  const M = findModule(mid);
  if (!M) { homeView(); return; }
  const lv = LEVELS.find((x) => x.id === M.level);
  const d = modDone(M), n = M.lessons.length;
  const next = M.lessons.find((l) => !isDone(l.id)) || M.lessons[0];
  const i = MODULES.indexOf(M), prev = MODULES[i - 1], nxt = MODULES[i + 1];
  document.title = `${M.title} — System Design Lab`;
  view.innerHTML = `
  <section class="page mpage lv-${M.level}">
    <div class="crumb"><a href="#/">${t('index')}</a> <span>/ ${esc(lv.name)} · ${esc(lv.title)}</span></div>
    <div class="mhead">
      <span class="mod-num">${esc(M.code)}</span>
      <h1>${esc(M.title)}</h1>
    </div>
    <p class="lead">${esc(M.blurb)}</p>
    <div class="mbar"><span style="width:${(100 * d / n).toFixed(0)}%"></span></div>
    <div class="cta">
      <a class="btn primary" href="#/l/${next.id}">${d ? (d === n ? t('modReview') : t('modCont')) : t('modStart')}: ${esc(next.title)} →</a>
      ${M.quiz?.length ? `<a class="btn" href="#/quiz/${M.id}">${t('quizN', M.quiz.length)}${quizBest[M.id] != null ? t('best', quizBest[M.id], M.quiz.length) : ''}</a>` : ''}
    </div>
    <ol class="mlessons">
      ${M.lessons.map((l, k) => `<li class="${isDone(l.id) ? 'done' : ''}"><a href="#/l/${l.id}">
        <span class="ml-n">${isDone(l.id) ? '✓' : k + 1}</span>
        <span class="ml-b"><b>${esc(l.title)}</b><span>${esc(l.summary || '')}</span></span>
        <span class="ml-m">${t('min', l.mins)}${l.steps.some((s) => s.lab) ? '<em class="tag labtag">LAB</em>' : ''}</span>
      </a></li>`).join('')}
    </ol>
    <div class="mnav">
      ${prev ? `<a href="#/m/${prev.id}">← ${esc(prev.code)} ${esc(prev.title)}</a>` : '<span></span>'}
      ${nxt ? `<a href="#/m/${nxt.id}">${esc(nxt.code)} ${esc(nxt.title)} →</a>` : ''}
    </div>
  </section>`;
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
      <div class="crumb"><a href="#/">${t('crumbIndex')}</a> / <a href="#/m/${M.id}">${esc(M.code)} · ${esc(M.title)}</a> <span>/ ${t('lessonOf', li + 1, M.lessons.length)}</span></div>
      <div class="lhead">
        <h1>${esc(L.title)}</h1>
        <div class="chips"><span class="chip">${t('min', L.mins)}</span><span class="chip lv lv-${M.level}">${esc(levelWord(L.level) || LEVELS.find((x) => x.id === M.level).name)}</span><span class="chip">${t('steps', steps.length)}</span></div>
      </div>
      <p class="lsum">${esc(L.summary)}</p>
      <div class="stagecard">
        <div class="metrics" id="metrics"></div>
        <div class="stagewrap">
          <svg class="stage" id="stage" role="img" aria-label="${esc(t('diagram', L.title))}"></svg>
        </div>
        <div class="stagefoot">
          <div class="legend" id="legend"></div>
          <div class="stagectl">
            <button class="icon-btn" id="replay" title="${t('replay')}">↻</button>
            <button class="icon-btn" id="pause" title="${t('pause')}">❚❚</button>
            <select id="speed" title="${t('speed')}"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
          </div>
        </div>
      </div>
      <div class="timeline">
        <div class="tl-head"><span>${t('inLesson')}</span><span id="tlCount"></span></div>
        <ol id="dots"></ol>
      </div>
    </div>
    <aside class="lside">
      <div class="panel" id="panel"></div>
      <div class="learn${isDone(L.id) ? ' done' : ''}" id="learnBox">
        <div class="learn-h">${t('youLearn')}</div>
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
      return `<div class="metric ${cls}"><div class="mlabel">${esc(m.label)}</div><div class="mval">${v == null ? '—' : esc(value(v))}</div></div>`;
    }).join('');
    $('#metrics').style.display = (L.metrics || []).length ? '' : 'none';
  }
  function renderLegend(st) {
    const kinds = [...new Set((st.flows || []).map((f) => normFlow(f).kind))];
    const lbl = { ...(isVi() ? KIND_VI : KIND_LABEL), ...(isVi() ? {} : L.legend || {}) };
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
      <div class="p-top"><span>${t('stepOf', i + 1, steps.length)}</span>${s.tag && !(lab && /^lab$/i.test(s.tag)) ? `<span class="tag">${esc(tag(s.tag))}</span>` : ''}${lab ? '<span class="tag labtag">LAB</span>' : ''}</div>
      <h2>${esc(s.title)}</h2>
      <div class="ptext">${md(s.text)}</div>
      ${s.key ? `<div class="keyidea"><div class="kh">${t('keyIdea')}</div>${md(s.key)}</div>` : ''}
      ${lab ? `<div class="lab"><div class="lab-h">${esc(lab.title || t('tryIt'))}</div>${(lab.controls || []).map(ctlHtml).join('')}<div class="labout" id="labout">${out}</div></div>` : ''}
      <div class="pnav">
        <button class="btn" id="back" ${i === 0 ? 'disabled' : ''}>${t('back')}</button>
        ${last
          ? (next ? `<a class="btn primary" href="#/l/${next.id}">${esc(t('nextLesson', next.title))}</a>` : `<a class="btn primary" href="#/">${t('finish')}</a>`)
          : `<button class="btn primary" id="fwd">${esc(t('next', L.steps[i + 1].title))}</button>`}
      </div>
      ${last && M.quiz?.length && li === M.lessons.length - 1 ? `<a class="quizcta" href="#/quiz/${M.id}">${esc(t('quizCta', M.title, M.quiz.length))}</a>` : ''}
      <div class="kbd">${t('kbd')}</div>`;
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
    $('#tlCount').textContent = t('stepOfLong', i + 1, steps.length);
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
  document.title = t('tQuizzes') + ' — System Design Lab';
  view.innerHTML = `<section class="page"><h1>${t('tQuizzes')}</h1><p class="lead">${t('quizLead')}</p>
  <div class="qlist">${MODULES.filter((m) => m.quiz?.length).map((m) => `<a class="qitem lv-${m.level}" href="#/quiz/${m.id}"><span class="mod-num">${esc(m.code)}</span><b>${esc(m.title)}</b><span>${t('nQuestions', m.quiz.length)}${quizBest[m.id] != null ? t('best', quizBest[m.id], m.quiz.length) : ''}</span></a>`).join('')}</div></section>`;
}
function quizView(mid) {
  const M = findModule(mid);
  if (!M || !M.quiz) { quizzesView(); return null; }
  document.title = `${t('tQuiz', M.title)} — System Design Lab`;
  let q = 0, score = 0, picked = null;
  const render = () => {
    if (q >= M.quiz.length) {
      if (quizBest[M.id] == null || score > quizBest[M.id]) { quizBest[M.id] = score; store.set('quiz', quizBest); }
      view.innerHTML = `<section class="page quiz"><div class="quiz-top"><a href="#/quizzes">${t('allQuizzes')}</a><button class="btn" id="restart">↺ Làm lại từ đầu</button></div>
      <div class="qcard done"><h1>${score} / ${M.quiz.length}</h1><p>${score === M.quiz.length ? t('perfect') : score >= M.quiz.length * 0.7 ? t('solid') : t('again')}</p>
      <div class="cta"><button class="btn primary" id="restart2">↺ Làm lại từ đầu</button><a class="btn" href="#/l/${M.lessons[0].id}">${t('reviewLessons')}</a></div></div></section>`;
      $('#restart').onclick = $('#restart2').onclick = () => { q = 0; score = 0; picked = null; render(); };
      return;
    }
    const Q = M.quiz[q];
    view.innerHTML = `<section class="page quiz">
      <div class="quiz-top"><a href="#/quizzes">${t('allQuizzes')}</a><span>${esc(M.code)} · ${esc(M.title)}</span><button class="btn" id="restart">↺ Làm lại từ đầu</button></div>
      <div class="qbar"><i style="width:${(100 * q / M.quiz.length).toFixed(0)}%"></i></div>
      <div class="qcard">
        <div class="qnum">${t('qOf', q + 1, M.quiz.length, score)}</div>
        <h2>${md(Q.q)}</h2>
        <div class="opts">${Q.o.map((o, k) => `<button class="opt ${picked != null ? (k === Q.a ? 'right' : k === picked ? 'wrong' : 'dim') : ''}" data-k="${k}" ${picked != null ? 'disabled' : ''}>${inline(esc(o))}</button>`).join('')}</div>
        ${picked != null ? `<div class="expl ${picked === Q.a ? 'ok' : 'no'}"><b>${picked === Q.a ? t('correct') : t('notQuite')}</b> ${md(Q.e)}</div><div class="cta"><button class="btn primary" id="nextq">${q + 1 < M.quiz.length ? t('nextQ') : t('seeScore')}</button></div>` : ''}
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
  document.title = t('tCheat') + ' — System Design Lab';
  view.innerHTML = `<section class="page cheat"><h1>${t('tCheat')}</h1><p class="lead">${t('cheatLead')}</p>
  ${CHEATSHEET.map((sec) => `<div class="csec"><h2>${esc(sec.title)}</h2>${sec.note ? `<p class="muted">${esc(sec.note)}</p>` : ''}
    ${sec.rows ? `<table><thead><tr>${sec.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${sec.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(esc(c))}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
    ${sec.list ? `<ul>${sec.list.map((x) => `<li>${inline(esc(x))}</li>`).join('')}</ul>` : ''}
    ${sec.lesson ? `<a class="cslink" href="#/l/${sec.lesson}">${t('seeMotion')}</a>` : ''}</div>`).join('')}</section>`;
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
  sRes.innerHTML = items.length ? items.map((x, k) => `<a href="#/l/${x.l.id}" class="${k === 0 ? 'sel' : ''}"><b>${esc(x.l.title)}</b><span>${esc(x.m.code)} · ${esc(x.m.title)}</span></a>`).join('') : `<div class="muted pad">${t('noMatch')}</div>`;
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

(async () => {
  const saved = store.get('lang', null);
  const first = saved || ((navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en');
  await setLang(first, { MODULES, LEVELS, CHEATSHEET });
  paintChrome();
  updateHeaderProgress();
  route();
})();
