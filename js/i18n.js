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
  Overloaded: 'Quá tải', Healthy: 'Ổn định', Busy: 'Bận', healthy: 'ổn định', accepted: 'được chấp nhận', Accepted: 'Được chấp nhận', rejected: 'bị từ chối', served: 'phục vụ được', failing: 'đang lỗi', Failing: 'Đang lỗi',
  Down: 'Sập', DOWN: 'SẬP', down: 'sập', Up: 'Chạy', None: 'Không có', none: 'không có', Yes: 'Có', No: 'Không', yes: 'có', no: 'không', Any: 'Bất kỳ', any: 'bất kỳ', All: 'Tất cả',
  High: 'Cao', Low: 'Thấp', Higher: 'Cao hơn', Lower: 'Thấp hơn', Slow: 'Chậm', Simple: 'Đơn giản', Risky: 'Rủi ro', Weak: 'Yếu', Strong: 'Mạnh', strong: 'mạnh', Calm: 'Êm', Free: 'Rảnh', Working: 'Đang chạy', Live: 'Trực tiếp', Offline: 'Offline', Online: 'Online',
  Instant: 'Tức thì', Automatic: 'Tự động', Seconds: 'Vài giây', seconds: 'vài giây', Hours: 'Vài giờ', hours: 'vài giờ', Possible: 'Có thể', Balanced: 'Cân bằng', Hotspot: 'Điểm nóng', Failed: 'Thất bại', Booked: 'Đã đặt', Committed: 'Đã commit', Recovering: 'Đang hồi phục', Hanging: 'Treo', Different: 'Khác nhau',
  Hit: 'Hit', Miss: 'Miss', Independent: 'Độc lập', Everyone: 'Mọi người', Overwhelmed: 'Bị đè bẹp', Local: 'Cục bộ', Freely: 'Thoải mái', Stream: 'Stream', Batch: 'Batch', Pull: 'Pull',
  'Too many writes': 'Quá nhiều lượt ghi', 'Second buyer rejected / retries': 'Người mua thứ hai bị từ chối / retry', 'Double booking': 'Đặt trùng', 'Lock waits pile up': 'Chờ khóa dồn ứ', 'Retry storm': 'Bão retry', Corrupt: 'Hỏng dữ liệu',
  'Logged out!': 'Bị đăng xuất!', 'Total outage': 'Sập toàn bộ', 'Array lost': 'Mất cả mảng', 'Degraded: rebuild now': 'Suy giảm: rebuild ngay', 'Attack succeeds': 'Tấn công thành công', 'Blocked (no CORS)': 'Bị chặn (không có CORS)', 'Your app is blocked': 'App của bạn bị chặn', 'Only your app allowed': 'Chỉ app của bạn được phép', 'Anyone can read': 'Ai cũng đọc được',
  'Rejected: no majority': 'Bị từ chối: không có đa số', 'Newer write lost': 'Mất lượt ghi mới hơn', 'Unflushed writes gone': 'Mất các lượt ghi chưa đẩy xuống', 'Under control': 'Trong tầm kiểm soát', 'Can’t recover': 'Không hồi phục được', 'Fast error / fallback': 'Lỗi nhanh / phương án dự phòng',
  'Up, but slower (cache gone)': 'Vẫn chạy, nhưng chậm hơn (mất cache)', 'App server is a SPOF': 'App server là SPOF', 'Database is a bottleneck': 'Database là nút thắt', 'Lose 25% capacity': 'Mất 25% năng lực', 'Some ops fail': 'Một số thao tác lỗi', 'Only that region’s users affected': 'Chỉ người dùng của region đó bị ảnh hưởng',
  'No (US side errors)': 'Không (phía Mỹ lỗi)', 'No: last item sold twice': 'Không: món cuối bị bán hai lần', 'No: sees old name': 'Không: thấy tên cũ', 'Yes on crash': 'Có, khi sập', 'Yes, on any server': 'Có, trên server bất kỳ', 'Yes: R + W > N': 'Có: R + W > N', 'Maybe stale: R + W ≤ N': 'Có thể cũ: R + W ≤ N',
  'Only on A': 'Chỉ trên A', 'Only the one that changed': 'Chỉ cái đã thay đổi', 'Stays in its region': 'Ở yên trong region', 'Partitioned by home region': 'Chia theo region nhà', 'Stale until rebuild': 'Cũ cho tới khi dựng lại', 'Hours old': 'Cũ vài giờ', 'Event published reliably': 'Sự kiện được phát tin cậy', 'Prepared (locked)': 'Đã chuẩn bị (đang khóa)', 'Waiting for coordinator': 'Chờ coordinator',
  'Normal operation': 'Hoạt động bình thường', 'No partition': 'Không bị chia cắt', 'Checking…': 'Đang kiểm tra…', 'Reached!': 'Đã tới!', 'Half a trip!': 'Nửa chuyến đi!', '$100 vanished!': 'Mất 100 đô!', '200 OK: data leaked!': '200 OK: lộ dữ liệu!', '403 Forbidden': '403 Forbidden',
  'User waits 1.5 s': 'Người dùng chờ 1,5 s', 'User waits 5 ms': 'Người dùng chờ 5 ms', '“Pay later” option shown': 'Hiện tùy chọn “Thanh toán sau”', 'delivered on reconnect': 'giao khi kết nối lại', 'unlimited (fail open)': 'không giới hạn (fail open)', 'strong (R+W>N)': 'mạnh (R+W>N)', 'Until TTL': 'Tới khi hết TTL', 'Until TTL expires': 'Tới khi TTL hết hạn',
  'One unit': 'Một khối', 'Great up to ~20 devs': 'Tốt tới ~20 dev', 'Bug can take down all': 'Một bug có thể kéo sập tất cả', 'Clear layers': 'Tầng rõ ràng', 'Still one process': 'Vẫn là một tiến trình', 'Per service': 'Theo từng service', 'Shared bus & DB': 'Dùng chung bus và DB', 'Bus is critical': 'Bus là điểm sống còn', 'Many teams in parallel': 'Nhiều nhóm song song', 'Isolated, but network calls fail': 'Cô lập, nhưng lời gọi mạng có thể lỗi',
  'none held': 'không giữ', '1 per user (held)': '1 mỗi người (giữ mở)', '1 per user (stream)': '1 mỗi người (stream)', '1 per user (two-way)': '1 mỗi người (hai chiều)', '0 effects': '0 tác dụng phụ',
  'Store lookup per request': 'Tra kho ở mỗi request', 'Waits for expiry': 'Chờ hết hạn', 'None (verify signature)': 'Không (kiểm tra chữ ký)', 'Via provider': 'Qua nhà cung cấp', 'Token verify': 'Kiểm tra token',
  'Escape output + Content-Security-Policy': 'Escape đầu ra + Content-Security-Policy', 'Parameterised queries': 'Truy vấn tham số hóa', 'SameSite cookies + CSRF tokens': 'Cookie SameSite + token CSRF', 'CDN/WAF + rate limits + autoscaling': 'CDN/WAF + rate limit + autoscaling',
  thousands: 'hàng nghìn', hundreds: 'hàng trăm', 'per API': 'theo từng API', 'a few dozen': 'vài chục', 'per release': 'mỗi lần phát hành', scheduled: 'theo lịch', 'ms each': 'vài ms mỗi cái', 'minutes, flaky': 'vài phút, chập chờn', 'in production': 'trên production',
  '15 min (redeploy old)': '15 phút (deploy lại bản cũ)', '10 min': '10 phút', 'Seconds (switch back)': 'Vài giây (chuyển lại)', 'Instant: flip the flag': 'Tức thì: lật flag',
  'Violates open/closed': 'Vi phạm open/closed', 'Open/closed ✓': 'Open/closed ✓', 'Checkout + every switch + all their tests': 'Checkout + mọi switch + toàn bộ test của chúng', '1 new class': '1 class mới',
  'Add servers (easy)': 'Thêm server (dễ)', 'Up → replicas → shards (hard)': 'Scale up → replica → shard (khó)', 'Largest machine sold': 'Máy lớn nhất bán trên thị trường', 'Remove the bottleneck you have': 'Gỡ đúng nút thắt đang có',
  'Raw disk, one machine': 'Disk thô, một máy', 'Folders & paths, shared': 'Thư mục và đường dẫn, dùng chung', 'HTTP API: key → blob': 'HTTP API: key → blob', 'Databases, OS disks': 'Database, ổ hệ điều hành', 'Shared config, legacy apps': 'Cấu hình dùng chung, ứng dụng cũ', 'Photos, video, backups': 'Ảnh, video, backup',
  'All upload bytes': 'Toàn bộ byte upload', 'Metadata only': 'Chỉ metadata', 'Phone → API → storage': 'Điện thoại → API → storage', 'Phone → storage directly': 'Điện thoại → storage trực tiếp',
  'Render every visit': 'Render mỗi lượt xem', 'API calls only': 'Chỉ các lời gọi API', 'Tiny JSON only': 'Chỉ JSON nhỏ', 'From network': 'Từ mạng', 'Sequential, very fast': 'Tuần tự, rất nhanh', 'Random I/O': 'I/O ngẫu nhiên', 'May check several files': 'Có thể phải xem nhiều file',
  'Live address book': 'Danh bạ sống', 'Instances come and go': 'Instance đến rồi đi', 'Single front door': 'Một cửa ngõ duy nhất', 'Network features without code': 'Tính năng mạng không cần code', 'Loose coupling, fan-out': 'Coupling lỏng, fan-out', 'Spiky, event-based jobs': 'Job giật cục, theo sự kiện', 'Different clients, different needs': 'Client khác nhau, nhu cầu khác nhau',
  'Is something wrong? How much? Since when?': 'Có gì sai không? Bao nhiêu? Từ khi nào?', 'What exactly happened to this request?': 'Chính xác điều gì đã xảy ra với request này?', 'Where did the time go across services?': 'Thời gian tiêu tốn ở đâu giữa các service?',
  'Fast, one place': 'Nhanh, một chỗ', 'Higher, always on': 'Cao hơn, luôn bật', 'Low, simple': 'Thấp, đơn giản', 'Practically none': 'Gần như không', 'Free (work moved off)': 'Rảnh (việc đã chuyển đi)', 'Views from CDN': 'Lượt xem từ CDN', '~95% from CDN': '~95% từ CDN',
  'Shared everything': 'Dùng chung mọi thứ', 'Blast radius': 'Phạm vi ảnh hưởng', 'Both (merged)': 'Cả hai (đã gộp)', 'Fed by CDC': 'Được nuôi bằng CDC', 'The event log': 'Log sự kiện', 'The database': 'Database', 'Needs TLS terminated': 'Cần terminate TLS', 'IP + port only': 'Chỉ IP + port', 'URL, headers, cookies': 'URL, header, cookie',
  'target < 100 ms': 'mục tiêu < 100 ms', 'target < 200 ms': 'mục tiêu < 200 ms', '99.9% target': 'mục tiêu 99,9%', 'Semi-sync': 'Bán đồng bộ', 'Single leader': 'Một leader', 'Multi-leader': 'Nhiều leader', 'Leaderless (Dynamo-style)': 'Không leader (kiểu Dynamo)', 'Scatter-gather': 'Scatter-gather',
  'Building the wrong thing': 'Xây sai thứ', 'Requirements': 'Yêu cầu', 'Estimation': 'Ước lượng', 'API design': 'Thiết kế API', 'Data model': 'Mô hình dữ liệu', 'High-level design': 'Thiết kế tổng thể', 'Single points of failure': 'Single point of failure', 'Scaled design': 'Thiết kế đã mở rộng', 'Single responsibility': 'Single responsibility',
};
// Values built from numbers keep their number and translate the words around it.
const VALUE_RULES = [[/× the limit$/, '× giới hạn'], [/ years$/, ' năm'], [/ minutes$/, ' phút'], [/ hours$/, ' giờ'], [/ per day$/, ' mỗi ngày'], [/ servers$/, ' server'], [/ pages$/, ' trang'], [/ of traffic$/, ' traffic'], [/ of time$/, ' thời gian'], [/^Node (\d+)$/, 'Node $1']];
export function value(v) {
  if (LANG !== 'vi' || typeof v !== 'string') return v;
  if (VALUES[v]) return VALUES[v];
  for (const [re, rep] of VALUE_RULES) if (re.test(v)) return v.replace(re, rep);
  return v;
}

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
