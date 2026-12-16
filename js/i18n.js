// Language support: English is the source text; Vietnamese is an overlay loaded on demand.
export const LANGS = ['en', 'vi'];
export let LANG = 'en';
export const isVi = () => LANG === 'vi';
/** Pick the Vietnamese text when the page is in Vietnamese and one is given. */
export const tx = (en, vi) => (LANG === 'vi' && vi != null ? vi : en);

const UI = {
  en: {
    learn: 'Learn', quizzes: 'Quizzes', cheatsheet: 'Cheatsheet',
    searchBtn: 'Search lessons…', searchPh: 'Search lessons and concepts…', searchAria: 'Search lessons', noMatch: 'No lessons match.',
    progressTitle: 'Lessons completed', themeTitle: 'Colour theme', themeBeige: 'Beige (study)', themeWhite: 'White', themeDark: 'Dark', langAria: 'Language',
    eyebrow: (m, l) => `Interactive course · ${m} modules · ${l} lessons`,
    heroH1: 'Learn system design by <span class="hl">watching systems run</span>.',
    heroLead: 'Every lesson is a living diagram you can step through and break on purpose.',
    start: 'Start learning', cont: 'Continue', tryLab: 'Try the rate-limit lab',
    live: 'Live · 429 Too Many Requests',
    heroCap: 'A runaway script floods the API. The token bucket is empty, so its extra requests bounce back as <b>429</b> while normal users get through.',
    index: 'Course index', doneOf: (d, n) => `${d}/${n} lessons done`, nLessons: (n) => `${n} lessons`,
    foot: 'Built as an open learning resource. Progress is saved in this browser only.',
    modStart: 'Start', modCont: 'Continue', modReview: 'Review',
    quizN: (n) => `Quiz · ${n} questions`, best: (b, n) => ` · best ${b}/${n}`, min: (n) => `${n} min`,
    crumbIndex: 'Index', lessonOf: (a, b) => `Lesson ${a} of ${b}`, steps: (n) => `${n} steps`,
    replay: 'Replay this step (R)', pause: 'Pause traffic (Space)', speed: 'Animation speed', diagram: (t) => `Animated diagram for ${t}`,
    inLesson: 'In this lesson', youLearn: 'You’ll learn', stepOf: (a, b) => `Step ${a} / ${b}`, stepOfLong: (a, b) => `Step ${a} of ${b}`,
    keyIdea: 'Key idea', tryIt: 'Try it', back: '← Back', nextLesson: (t) => `Next lesson: ${t} →`, finish: 'Finish 🎉', next: (t) => `Next: ${t} →`,
    quizCta: (t, n) => `You finished ${t}. Take the quiz (${n} questions) →`,
    kbd: '<kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause',
    quizLead: 'A short quiz for each module, with the reason behind every answer.', nQuestions: (n) => `${n} questions`,
    allQuizzes: '← All quizzes', restart: '↺ Làm lại từ đầu', reviewLessons: 'Review lessons',
    perfect: 'Perfect. You know this module.', solid: 'Solid. Review the ones you missed.', again: 'Worth another pass through the lessons.',
    qOf: (a, b, s) => `Question ${a} of ${b} · score ${s}`, correct: 'Correct.', notQuite: 'Not quite.', nextQ: 'Next question →', seeScore: 'See score →',
    cheatLead: 'The numbers, choices and checklists from the course on one page.', seeMotion: 'See it in motion →',
    tTitle: 'System Design Lab — learn by watching systems run', tQuizzes: 'Quizzes', tQuiz: (t) => `Quiz: ${t}`, tCheat: 'Cheatsheet',
  },
  vi: {
    learn: 'Học', quizzes: 'Trắc nghiệm', cheatsheet: 'Tra cứu nhanh',
    searchBtn: 'Tìm bài học…', searchPh: 'Tìm bài học và khái niệm…', searchAria: 'Tìm bài học', noMatch: 'Không có bài nào khớp.',
    progressTitle: 'Số bài đã học', themeTitle: 'Màu giao diện', themeBeige: 'Be (học tập)', themeWhite: 'Trắng', themeDark: 'Tối', langAria: 'Ngôn ngữ',
    eyebrow: (m, l) => `Khóa học tương tác · ${m} module · ${l} bài`,
    heroH1: 'Học system design bằng cách <span class="hl">xem hệ thống vận hành</span>.',
    heroLead: 'Mỗi bài là một sơ đồ sống: bạn đi qua từng bước và cố tình làm hỏng nó để hiểu.',
    start: 'Bắt đầu học', cont: 'Học tiếp', tryLab: 'Thử lab rate limit',
    live: 'Trực tiếp · 429 Too Many Requests',
    heroCap: 'Một script mất kiểm soát dội request vào API. Token bucket đã cạn nên request thừa bị trả về <b>429</b>, còn người dùng bình thường vẫn đi qua.',
    index: 'Mục lục khóa học', doneOf: (d, n) => `đã học ${d}/${n} bài`, nLessons: (n) => `${n} bài`,
    foot: 'Tài nguyên học tập mở. Tiến độ chỉ lưu trong trình duyệt này.',
    modStart: 'Bắt đầu', modCont: 'Học tiếp', modReview: 'Ôn lại',
    quizN: (n) => `Trắc nghiệm · ${n} câu`, best: (b, n) => ` · cao nhất ${b}/${n}`, min: (n) => `${n} phút`,
    crumbIndex: 'Mục lục', lessonOf: (a, b) => `Bài ${a} / ${b}`, steps: (n) => `${n} bước`,
    replay: 'Phát lại bước này (R)', pause: 'Tạm dừng (Space)', speed: 'Tốc độ hoạt ảnh', diagram: (t) => `Sơ đồ động cho ${t}`,
    inLesson: 'Trong bài này', youLearn: 'Bạn sẽ học', stepOf: (a, b) => `Bước ${a} / ${b}`, stepOfLong: (a, b) => `Bước ${a} / ${b}`,
    keyIdea: 'Ý chính', tryIt: 'Thử nghiệm', back: '← Quay lại', nextLesson: (t) => `Bài tiếp: ${t} →`, finish: 'Hoàn thành 🎉', next: (t) => `Tiếp: ${t} →`,
    quizCta: (t, n) => `Bạn đã học xong ${t}. Làm trắc nghiệm (${n} câu) →`,
    kbd: '<kbd>←</kbd> <kbd>→</kbd> chuyển bước · <kbd>R</kbd> phát lại · <kbd>Space</kbd> tạm dừng',
    quizLead: 'Mỗi module có một bài trắc nghiệm ngắn, kèm giải thích cho từng đáp án.', nQuestions: (n) => `${n} câu`,
    allQuizzes: '← Tất cả bài trắc nghiệm', restart: '↺ Làm lại từ đầu', reviewLessons: 'Ôn lại bài học',
    perfect: 'Hoàn hảo. Bạn đã nắm vững module này.', solid: 'Khá tốt. Hãy xem lại những câu còn sai.', again: 'Nên học lại các bài thêm một lượt.',
    qOf: (a, b, s) => `Câu ${a} / ${b} · điểm ${s}`, correct: 'Chính xác.', notQuite: 'Chưa đúng.', nextQ: 'Câu tiếp →', seeScore: 'Xem điểm →',
    cheatLead: 'Các con số, lựa chọn và checklist của cả khóa học trên một trang.', seeMotion: 'Xem nó chạy →',
    tTitle: 'System Design Lab — học bằng cách xem hệ thống vận hành', tQuizzes: 'Trắc nghiệm', tQuiz: (t) => `Trắc nghiệm: ${t}`, tCheat: 'Tra cứu nhanh',
  },
};
/** UI string; functions take arguments. */
export function t(key, ...a) {
  const v = UI[LANG][key] ?? UI.en[key];
  return typeof v === 'function' ? v(...a) : v;
}

// Short labels that repeat across lessons.
const TAGS = {
  Lab: 'Lab', Concept: 'Khái niệm', Problem: 'Vấn đề', Practice: 'Thực tế', 'Deep dive': 'Đào sâu', Workflow: 'Quy trình', Pattern: 'Pattern', Fix: 'Cách sửa',
  Topology: 'Cấu trúc', Style: 'Kiểu', Reach: 'Phạm vi', Principle: 'Nguyên tắc', Mechanism: 'Cơ chế', Estimate: 'Ước lượng', Component: 'Thành phần', Tools: 'Công cụ',
  Pipeline: 'Pipeline', Math: 'Tính toán', Ladder: 'Bậc thang', 'In practice': 'Thực tế', Caveat: 'Lưu ý', Basics: 'Cơ bản', Algorithm: 'Thuật toán',
  Workaround: 'Cách lách', 'Use cases': 'Ứng dụng', Today: 'Hiện nay', Start: 'Bắt đầu',
};
export function tag(s) {
  if (LANG !== 'vi' || !s) return s;
  if (TAGS[s]) return TAGS[s];
  const m = /^(Step|Option|Type|Signal)\s+(\d+)$/.exec(s);
  if (m) return { Step: 'Bước', Option: 'Phương án', Type: 'Loại', Signal: 'Tín hiệu' }[m[1]] + ' ' + m[2];
  return s;
}
const LEVEL_WORD = { Easy: 'Dễ', Medium: 'Trung bình', Hard: 'Khó' };
export const levelWord = (s) => (LANG === 'vi' && LEVEL_WORD[s]) || s;

export const KIND_VI = {
  req: 'request', res: 'response', write: 'ghi', read: 'đọc', async: 'tác vụ nền / async',
  fail: 'request lỗi', hit: 'cache hit', miss: 'cache miss', data: 'sao chép / dữ liệu', ctrl: 'điều khiển / heartbeat',
};

// Status words shown as metric values in labs.
const VALUES = {
  Overloaded: 'Quá tải', Healthy: 'Ổn định', Busy: 'Bận', healthy: 'ổn định', accepted: 'được chấp nhận', rejected: 'bị từ chối', served: 'phục vụ được', failing: 'đang lỗi',
  eventual: 'eventual', Down: 'Sập', down: 'sập', Up: 'Chạy', OK: 'OK', None: 'Không có', none: 'không có', Yes: 'Có', No: 'Không', yes: 'có', no: 'không',
};
export const value = (v) => (LANG === 'vi' && typeof v === 'string' && VALUES[v]) || v;

const LEVELS_VI = {
  1: { name: 'Cơ bản', title: 'Nền tảng', blurb: 'Request đi qua hệ thống thế nào, cách ước lượng, và những công cụ đầu tiên khi một server không còn đủ.' },
  2: { name: 'Trung cấp', title: 'Các khối xây dựng cốt lõi', blurb: 'Cache, database, queue, API và bảo mật: những thành phần mọi hệ thống thực tế đều dùng.' },
  3: { name: 'Nâng cao', title: 'Hệ thống phân tán', blurb: 'Lỗi, đồng thuận, pipeline dữ liệu và chạy nhiều region: điều gì thay đổi khi không còn một máy duy nhất.' },
  4: { name: 'Chuyên sâu', title: 'Chủ đề cấp Staff', blurb: 'Kiểm soát phạm vi ảnh hưởng, tail latency và phục vụ mô hình AI ở quy mô lớn.' },
  5: { name: 'Case study', title: 'Thiết kế trọn vẹn', blurb: 'Ghép mọi thứ lại: thiết kế đầy đủ từ yêu cầu đến mở rộng, từ dễ đến khó.' },
};

/* ---------- applying a language to the course data in place ---------- */
const snaps = new WeakMap();
const snap = (o, make) => { if (!snaps.has(o)) snaps.set(o, make()); return snaps.get(o); };
const pick = (ov, en) => (LANG === 'vi' && ov != null ? ov : en);
const viCache = {};

async function loadVi(MODULES) {
  await Promise.all(MODULES.map(async (M) => {
    if (viCache[M.id] !== undefined) return;
    try { viCache[M.id] = (await import(`./i18n/vi/${M.id}.js`)).default; } catch { viCache[M.id] = null; }
  }));
  if (viCache.cheat === undefined) { try { viCache.cheat = (await import('./i18n/vi/cheatsheet.js')).default; } catch { viCache.cheat = null; } }
}

function applyLab(lab, ov) {
  if (!lab) return;
  const en = snap(lab, () => ({ title: lab.title, controls: (lab.controls || []).map((c) => ({ label: c.label, options: c.options && c.options.map((o) => o[1]) })) }));
  lab.title = pick(ov?.title, en.title);
  (lab.controls || []).forEach((c, k) => {
    const oc = ov?.controls?.[c.id];
    const label = Array.isArray(oc) ? oc[0] : oc;
    const opts = Array.isArray(oc) ? oc[1] : null;
    c.label = pick(label, en.controls[k].label);
    if (c.options) c.options.forEach((o, j) => { o[1] = pick(opts?.[o[0]], en.controls[k].options[j]); });
  });
}

export async function setLang(lang, { MODULES, LEVELS, CHEATSHEET }) {
  LANG = LANGS.includes(lang) ? lang : 'en';
  if (LANG === 'vi') await loadVi(MODULES);
  for (const lv of LEVELS) {
    const en = snap(lv, () => ({ name: lv.name, title: lv.title, blurb: lv.blurb }));
    const o = LEVELS_VI[lv.id];
    lv.name = pick(o?.name, en.name); lv.title = pick(o?.title, en.title); lv.blurb = pick(o?.blurb, en.blurb);
  }
  for (const M of MODULES) {
    const o = LANG === 'vi' ? viCache[M.id] || {} : {};
    const en = snap(M, () => ({ title: M.title, blurb: M.blurb }));
    M.title = pick(o.title, en.title); M.blurb = pick(o.blurb, en.blurb);
    (M.quiz || []).forEach((q, i) => {
      const qe = snap(q, () => ({ q: q.q, o: [...q.o], e: q.e }));
      const oq = o.quiz?.[i];
      q.q = pick(oq?.q, qe.q); q.o = pick(oq?.o, qe.o); q.e = pick(oq?.e, qe.e);
    });
    for (const L of M.lessons) {
      const ol = o.lessons?.[L.id] || {};
      const le = snap(L, () => ({ title: L.title, summary: L.summary, learn: L.learn, legend: L.legend }));
      L.title = pick(ol.title, le.title); L.summary = pick(ol.summary, le.summary); L.learn = pick(ol.learn, le.learn);
      (L.metrics || []).forEach((m) => { const me = snap(m, () => ({ label: m.label })); m.label = pick(ol.metrics?.[m.id], me.label); });
      if (L.lab) applyLab(L.lab, ol.lab);
      L.steps.forEach((s, k) => {
        const os = ol.steps?.[k] || {};
        const se = snap(s, () => ({ title: s.title, text: s.text, key: s.key }));
        s.title = pick(os.title, se.title); s.text = pick(os.text, se.text); s.key = pick(os.key, se.key);
        (s.notes || []).forEach((n, j) => {
          const ne = snap(n, () => ({ title: n.title, text: n.text }));
          const on = os.notes?.[j];
          n.title = pick(on?.title, ne.title); n.text = pick(on?.text, ne.text);
        });
        if (s.lab && s.lab !== true) applyLab(s.lab, os.lab);
      });
    }
  }
  const oc = LANG === 'vi' ? viCache.cheat : null;
  (CHEATSHEET || []).forEach((sec, i) => {
    const se = snap(sec, () => ({ title: sec.title, note: sec.note, head: sec.head && [...sec.head], rows: sec.rows && sec.rows.map((r) => [...r]), list: sec.list && [...sec.list] }));
    const os = oc?.[i] || {};
    sec.title = pick(os.title, se.title); sec.note = pick(os.note, se.note);
    if (sec.head) sec.head = pick(os.head, se.head);
    if (sec.rows) sec.rows = pick(os.rows, se.rows);
    if (sec.list) sec.list = pick(os.list, se.list);
  });
  document.documentElement.lang = LANG;
}
