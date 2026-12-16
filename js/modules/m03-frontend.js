import { ms, num, bytes, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const rendering = {
  id: 'rendering-strategies',
  title: 'Rendering: CSR, SSR & SSG',
  mins: 8,
  summary: 'Where the HTML gets built changes speed, server cost, freshness and SEO.',
  learn: ['Client-side rendering', 'Server-side rendering', 'Static generation and ISR', 'Choosing per page'],
  metrics: [{ id: 'fcp', label: 'First content' }, { id: 'load', label: 'Server work / visit' }, { id: 'fresh', label: 'Freshness' }, { id: 'seo', label: 'SEO' }],
  nodes: {
    b: { t: 'browser', x: 10, y: 50, label: 'Browser' },
    cdn: { t: 'cdn', x: 38, y: 24, label: 'CDN', sub: 'static files' },
    ssr: { t: 'server', x: 38, y: 76, label: 'Render server', sub: 'builds HTML' },
    api: { t: 'service', x: 68, y: 50, label: 'API' },
    db: { t: 'db', x: 90, y: 50, label: 'Database' },
    build: { t: 'worker', x: 68, y: 18, label: 'Build step', sub: 'at deploy time' },
  },
  steps: [
    {
      title: 'Client-side rendering (CSR)', tag: 'Option 1', show: ['b', 'cdn', 'api', 'db'],
      flows: [['b', 'cdn', 'req'], ['cdn', 'b', 'res', { edge: { label: 'empty HTML + big JS' } }], ['b', 'api', 'req', { rate: 0.7 }], ['api', 'db', 'read', { rate: 0.7 }], ['api', 'b', 'res', { rate: 0.7 }]],
      m: { fcp: ['1.8 s', 'warn'], load: 'API calls only', fresh: 'Live', seo: ['Weak', 'warn'] },
      text: `The server sends an almost empty HTML page and a JavaScript bundle. The browser downloads the JS, runs it, then calls the API and builds the page itself.

It is simple to host (just files on a CDN) and great for app-like screens after login, but the first screen is slow and search engines may see an empty page.`,
    },
    {
      title: 'Server-side rendering (SSR)', tag: 'Option 2', show: ['b', 'ssr', 'api', 'db'],
      flows: [['b', 'ssr', 'req'], ['ssr', 'api', 'req'], ['api', 'db', 'read'], ['api', 'ssr', 'res'], ['ssr', 'b', 'res', { edge: { label: 'full HTML' } }]],
      m: { fcp: ['0.7 s', 'good'], load: ['Render every visit', 'warn'], fresh: 'Live', seo: ['Strong', 'good'] },
      text: `A server builds the full HTML for each request. The user sees content as soon as the HTML arrives; JavaScript then "hydrates" it to make it interactive.

Fast first paint and good SEO, but now you run servers that do work on **every** page view.`,
    },
    {
      title: 'Static generation (SSG)', tag: 'Option 3', show: ['b', 'cdn', 'build', 'api', 'db'],
      flows: [['build', 'api', 'req', { rate: 0.3 }], ['api', 'db', 'read', { rate: 0.3 }], ['build', 'cdn', 'write', { rate: 0.3 }], ['b', 'cdn', 'req', { rate: 1.6 }], ['cdn', 'b', 'res', { rate: 1.6 }]],
      m: { fcp: ['0.3 s', 'good'], load: ['None', 'good'], fresh: ['Stale until rebuild', 'warn'], seo: ['Strong', 'good'] },
      text: `Build every page **once**, at deploy time, and put the HTML on a CDN. Visits cost nothing and are as fast as possible.

The catch: content is only as fresh as the last build. **Incremental static regeneration (ISR)** rebuilds individual pages in the background every few minutes.`,
    },
    {
      title: 'Lab: choose per page', tag: 'Lab',
      lab: {
        title: 'Pick a strategy',
        controls: [
          { id: 'mode', type: 'select', label: 'Rendering strategy', options: [['csr', 'CSR – browser builds page'], ['ssr', 'SSR – server builds each visit'], ['ssg', 'SSG – built at deploy'], ['isr', 'ISR – static, refreshed every 60 s']], value: 'csr' },
          { id: 'rtt', label: 'User round-trip time', min: 10, max: 300, step: 10, value: 60, fmt: (v) => v + ' ms' },
        ],
        run(v) {
          const r = v.rtt;
          const M = {
            csr: { show: ['b', 'cdn', 'api', 'db'], fcp: 3 * r + 900, load: 'API calls only', fresh: 'Live', seo: ['Weak', 'warn'], flows: [['b', 'cdn', 'req'], ['cdn', 'b', 'res'], ['b', 'api', 'req', { rate: 0.7 }], ['api', 'db', 'read', { rate: 0.7 }], ['api', 'b', 'res', { rate: 0.7 }]] },
            ssr: { show: ['b', 'ssr', 'api', 'db'], fcp: 2 * r + 250, load: ['Render every visit', 'warn'], fresh: 'Live', seo: ['Strong', 'good'], flows: [['b', 'ssr', 'req'], ['ssr', 'api', 'req'], ['api', 'db', 'read'], ['api', 'ssr', 'res'], ['ssr', 'b', 'res']] },
            ssg: { show: ['b', 'cdn', 'build'], fcp: r + 120, load: ['None', 'good'], fresh: ['Until next deploy', 'bad'], seo: ['Strong', 'good'], flows: [['b', 'cdn', 'req', { rate: 1.6 }], ['cdn', 'b', 'res', { rate: 1.6 }]] },
            isr: { show: ['b', 'cdn', 'build', 'api', 'db'], fcp: r + 120, load: ['1 render / minute', 'good'], fresh: ['≤ 60 s old', 'warn'], seo: ['Strong', 'good'], flows: [['b', 'cdn', 'req', { rate: 1.6 }], ['cdn', 'b', 'res', { rate: 1.6 }], ['build', 'api', 'req', { rate: 0.2 }], ['api', 'db', 'read', { rate: 0.2 }], ['build', 'cdn', 'write', { rate: 0.2 }]] },
          }[v.mode];
          return {
            show: M.show, flows: M.flows,
            m: { fcp: [ms(M.fcp), grade(M.fcp, 800, 1800)], load: M.load, fresh: M.fresh, seo: M.seo },
            out: tx({ csr: 'Good for: dashboards and app screens behind login.', ssr: 'Good for: personalised pages that must be fresh and indexable (search results, product pages with stock).', ssg: 'Good for: docs, blogs, marketing pages.', isr: 'Good for: large catalogs where a minute of staleness is fine.' }[v.mode], { csr: 'Hợp cho: dashboard và màn hình ứng dụng sau đăng nhập.', ssr: 'Hợp cho: trang cá nhân hóa cần mới và được index (kết quả tìm kiếm, trang sản phẩm có tồn kho).', ssg: 'Hợp cho: tài liệu, blog, trang marketing.', isr: 'Hợp cho: danh mục lớn, cũ một phút cũng không sao.' }[v.mode]),
          };
        },
      },
      text: `Switch between the four strategies and raise the round-trip time for a far-away user. CSR suffers most because it needs several round trips before anything appears.

Modern frameworks let you choose **per page**: static marketing pages, SSR product pages, CSR dashboards.`,
      key: 'Do the work as early and as few times as possible: at build time if you can, on the server if you must, in the browser for what is truly personal and interactive.',
    },
  ],
};

const perf = {
  id: 'web-performance',
  title: 'Web Performance: Fewer, Smaller, Later',
  mins: 8,
  summary: 'Lazy loading, code splitting, compression and caching: the toolbox for fast pages.',
  learn: ['Minimizing network requests', 'Code splitting and lazy loading', 'Compression and HTTP/2', 'Core Web Vitals (LCP, INP, CLS)'],
  metrics: [{ id: 'req', label: 'Requests' }, { id: 'kb', label: 'Bytes downloaded' }, { id: 'lcp', label: 'Largest content (LCP)' }],
  nodes: {
    b: { t: 'browser', x: 12, y: 50, label: 'Browser', sub: 'mobile, 4G' },
    cdn: { t: 'cdn', x: 50, y: 50, label: 'CDN / server' },
    js: { t: 'code', x: 84, y: 18, label: 'JavaScript', sub: '1.2 MB' },
    img: { t: 'doc', x: 84, y: 50, label: 'Images', sub: '30 files' },
    css: { t: 'doc', x: 84, y: 82, label: 'CSS + fonts', sub: '8 files' },
  },
  steps: [
    {
      title: 'The slow page', tag: 'Problem', show: ['b', 'cdn', 'js', 'img', 'css'],
      flows: [['b', 'cdn', 'req', { rate: 3 }], ['cdn', 'b', 'res', { rate: 3 }], ['cdn', 'js', 'read'], ['cdn', 'img', 'read', { rate: 2 }], ['cdn', 'css', 'read']],
      m: { req: ['42', 'bad'], kb: ['3.4 MB', 'bad'], lcp: ['4.2 s', 'bad'] },
      text: `A typical slow page downloads one huge JavaScript bundle, thirty full-size images and several CSS and font files, all before showing the main content.

On a phone with a slow network, every byte and every request hurts. The fixes fall into three ideas: **fewer, smaller, later**.`,
    },
    {
      title: 'Lab: apply the fixes', tag: 'Lab',
      lab: {
        title: 'Optimise the page',
        controls: [
          { id: 'split', type: 'toggle', label: 'Code splitting (load JS per page)', value: false },
          { id: 'lazy', type: 'toggle', label: 'Lazy-load images below the fold', value: false },
          { id: 'webp', type: 'toggle', label: 'Resize + modern formats (WebP/AVIF)', value: false },
          { id: 'gzip', type: 'toggle', label: 'Compress text (Brotli/gzip)', value: false },
          { id: 'h2', type: 'toggle', label: 'HTTP/2 + bundle small files', value: false },
        ],
        run(v) {
          let js = 1200, img = 2000, css = 200, reqs = 42;
          if (v.split) { js *= 0.35; }
          if (v.lazy) { img *= 0.3; reqs -= 22; }
          if (v.webp) img *= 0.4;
          if (v.gzip) { js *= 0.3; css *= 0.3; }
          if (v.h2) reqs = Math.max(6, Math.round(reqs * 0.45));
          const kb = js + img + css;
          const lcp = 400 + kb * 0.85 + reqs * 25;
          return {
            m: { req: [String(reqs), grade(reqs, 20, 35)], kb: [bytes(kb * 1000), grade(kb, 800, 2000)], lcp: [ms(lcp), grade(lcp, 2500, 4000)] },
            set: { js: { sub: bytes(js * 1000) }, img: { sub: bytes(img * 1000) + (v.lazy ? ' (8 now)' : '') }, css: { sub: bytes(css * 1000) } },
            flows: [['b', 'cdn', 'req', { rate: reqs / 14 }], ['cdn', 'b', 'res', { rate: reqs / 14 }], ['cdn', 'js', 'read', { rate: js / 600 }], ['cdn', 'img', 'read', { rate: img / 700 }], ['cdn', 'css', 'read', { rate: 0.5 }]],
            out: lcp < 2500 ? tx('✅ LCP under 2.5 s: Google counts this as "good".', '✅ LCP dưới 2,5 s: Google xếp vào mức "tốt".') : tx('Goal: LCP under 2.5 s on a mid-range phone.', 'Mục tiêu: LCP dưới 2,5 s trên điện thoại tầm trung.'),
          };
        },
      },
      text: `Turn on each optimisation and watch the byte count and LCP (when the biggest piece of content appears).

**Fewer**: bundle files, use HTTP/2. **Smaller**: compress, resize images, split code. **Later**: lazy-load what is below the fold.`,
      key: 'The fastest request is the one you never make. The next fastest is a small one from a nearby cache.',
    },
    {
      title: 'Core Web Vitals', tag: 'Measure', lab: null,
      notes: [{ x: 22, y: 64, title: 'Core Web Vitals (good)', text: 'LCP  largest content shown   < 2.5 s\nINP  reacts to a tap          < 200 ms\nCLS  layout jumps around      < 0.1', w: 400 }],
      text: `Google measures three things from real users: how fast the main content appears (**LCP**), how fast the page reacts to input (**INP**), and how much it jumps around while loading (**CLS**).

Measure them from real devices, not only your fast laptop. Long JavaScript tasks hurt INP; images without set sizes hurt CLS.`,
    },
  ],
};

const offline = {
  id: 'offline-workers',
  title: 'Offline Support & Web Workers',
  mins: 7,
  summary: 'Service workers keep apps working without a network; web workers keep the page smooth.',
  learn: ['What a service worker intercepts', 'Cache-first vs network-first', 'Progressive enhancement', 'Moving heavy work to a web worker'],
  metrics: [{ id: 'net', label: 'Network' }, { id: 'res', label: 'Page result' }, { id: 'ui', label: 'UI thread' }],
  nodes: {
    page: { t: 'browser', x: 12, y: 50, label: 'Page (UI thread)' },
    sw: { t: 'shield', x: 42, y: 50, label: 'Service worker', sub: 'proxy in browser' },
    cache: { t: 'cache', x: 42, y: 84, label: 'Cache storage' },
    net: { t: 'cloud', x: 78, y: 50, label: 'Server' },
    ww: { t: 'worker', x: 12, y: 16, label: 'Web worker', sub: 'background thread' },
  },
  steps: [
    {
      title: 'A proxy inside the browser', tag: 'Concept', show: ['page', 'sw', 'net', 'cache'],
      flows: [['page', 'sw', 'req'], ['sw', 'net', 'req'], ['net', 'sw', 'res'], ['sw', 'cache', 'write', { rate: 0.5 }], ['sw', 'page', 'res']],
      m: { net: ['Online', 'good'], res: 'From network', ui: 'Free' },
      text: `A **service worker** is a script that sits between your page and the network. Every request from the page passes through it, and it can answer from its own **cache**.

It runs separately from the page and keeps working after the tab is closed (for push notifications and background sync).`,
    },
    {
      title: 'Lab: go offline', tag: 'Lab',
      lab: {
        title: 'Network conditions',
        controls: [
          { id: 'off', type: 'toggle', label: 'Turn off the network', value: false },
          { id: 'strat', type: 'select', label: 'Caching strategy', options: [['none', 'No service worker'], ['net', 'Network first, cache fallback'], ['cache', 'Cache first (app shell)']], value: 'none' },
        ],
        run(v) {
          const f = [];
          let res, show = ['page', 'sw', 'net', 'cache'];
          if (v.strat === 'none') {
            show = ['page', 'net'];
            f.push(['page', 'net', v.off ? 'fail' : 'req']);
            if (!v.off) f.push(['net', 'page', 'res']);
            res = v.off ? ['Dinosaur error page', 'bad'] : 'From network';
          } else if (v.strat === 'net') {
            f.push(['page', 'sw', 'req'], ['sw', 'net', v.off ? 'fail' : 'req']);
            if (v.off) f.push(['sw', 'cache', 'read'], ['cache', 'sw', 'hit']); else f.push(['net', 'sw', 'res'], ['sw', 'cache', 'write', { rate: 0.5 }]);
            f.push(['sw', 'page', 'res']);
            res = v.off ? ['Last saved copy', 'warn'] : 'Fresh from network';
          } else {
            f.push(['page', 'sw', 'req'], ['sw', 'cache', 'read'], ['cache', 'sw', 'hit'], ['sw', 'page', 'res']);
            if (!v.off) f.push(['sw', 'net', 'async', { rate: 0.4 }]);
            res = ['Instant, from cache', 'good'];
          }
          return { show, flows: f, state: { net: v.off ? 'down' : undefined }, m: { net: v.off ? ['Offline', 'bad'] : ['Online', 'good'], res } };
        },
      },
      text: `Pick **no service worker** and turn the network off: the user gets an error page. Now try **network first** and **cache first**.

Cache-first loads the app shell instantly every time and refreshes in the background. This is how many web apps feel as fast as native ones.`,
      key: '**Progressive enhancement**: the page works at a basic level everywhere, and gets better when the browser supports more.',
    },
    {
      title: 'Web workers: keep the UI smooth', tag: 'Concept', lab: null, show: ['page', 'ww', 'sw', 'net'],
      flows: [['page', 'ww', 'async'], ['ww', 'page', 'res', { rate: 0.6 }], ['page', 'sw', 'req', { rate: 0.5 }], ['sw', 'net', 'req', { rate: 0.5 }]],
      m: { ui: ['Free (work moved off)', 'good'], net: 'Online', res: '—' },
      text: `JavaScript on a page runs on one main thread that also handles clicks and drawing. A heavy job (parsing a big file, image filters, search indexing) freezes the page.

A **web worker** runs code on a background thread. The page sends it a message, carries on, and gets the result later.`,
    },
  ],
};

const cors = {
  id: 'cors',
  title: 'CORS & the Same-Origin Policy',
  mins: 7,
  summary: 'Why your frontend on one domain can’t just call an API on another, and how servers allow it.',
  learn: ['The same-origin policy', 'What an origin is', 'Preflight OPTIONS requests', 'Safe CORS settings'],
  metrics: [{ id: 'origin', label: 'Origins' }, { id: 'result', label: 'Browser decision' }],
  nodes: {
    app: { t: 'browser', x: 12, y: 50, label: 'app.shop.com', sub: 'your frontend' },
    api: { t: 'server', x: 70, y: 50, label: 'api.shop.com', sub: 'your API' },
    evil: { t: 'browser', x: 12, y: 86, label: 'evil.example', sub: 'another site' },
  },
  steps: [
    {
      title: 'Same-origin policy', tag: 'Concept', show: ['app', 'api'],
      flows: [['app', 'api', 'fail']],
      m: { origin: 'Different', result: ['Blocked (no CORS)', 'bad'] },
      notes: [{ x: 26, y: 12, title: 'origin = scheme + host + port', text: 'https://app.shop.com\nhttps://api.shop.com   ← different host', w: 360 }],
      text: `Browsers only let a page read responses from its **own origin** (same scheme, host and port). This stops any website you visit from reading your bank's API with your cookies.

Your own frontend on **app.shop.com** calling **api.shop.com** is also cross-origin, so the browser blocks reading the response by default.`,
    },
    {
      title: 'Preflight: asking permission', tag: 'Mechanism',
      flows: [['app', 'api', 'ctrl', { edge: { label: 'OPTIONS (preflight)' } }], ['api', 'app', 'ctrl']],
      notes: [{ x: 22, y: 70, title: 'Server reply', text: 'Access-Control-Allow-Origin: https://app.shop.com\nAccess-Control-Allow-Methods: GET, POST\nAccess-Control-Allow-Headers: Content-Type', w: 470 }],
      m: { result: 'Checking…' },
      text: `For non-simple requests (JSON bodies, custom headers, PUT/DELETE) the browser first sends an **OPTIONS preflight** asking: "may app.shop.com send this?"

The server answers with **Access-Control-Allow-*** headers. CORS is enforced by the browser, using rules the server publishes.`,
    },
    {
      title: 'Lab: configure the API', tag: 'Lab', add: ['evil'], notes: [],
      lab: {
        title: 'Server CORS settings',
        controls: [{ id: 'cfg', type: 'select', label: 'Access-Control-Allow-Origin', options: [['none', '(not sent)'], ['app', 'https://app.shop.com'], ['star', '* (anyone)']], value: 'none' }, { id: 'cred', type: 'toggle', label: 'Requests send cookies (credentials)', value: true }],
        run(v) {
          const appOk = v.cfg === 'app' || (v.cfg === 'star' && !v.cred);
          const evilOk = v.cfg === 'star' && !v.cred;
          return {
            flows: [['app', 'api', appOk ? 'req' : 'fail'], ...(appOk ? [['api', 'app', 'res']] : []), ['evil', 'api', evilOk ? 'req' : 'fail', { rate: 0.6 }], ...(evilOk ? [['api', 'evil', 'res', { rate: 0.6 }]] : [])],
            m: { result: appOk ? (evilOk ? ['Anyone can read', 'warn'] : ['Only your app allowed', 'good']) : ['Your app is blocked', 'bad'] },
            out: v.cfg === 'star' && v.cred ? tx('Browsers refuse <code>*</code> together with credentials. List exact origins instead.', 'Trình duyệt từ chối <code>*</code> đi kèm credentials. Hãy liệt kê chính xác các origin.') : v.cfg === 'star' ? tx('Fine for a truly public API, never for one using cookies.', 'Ổn cho API thực sự công khai, không bao giờ cho API dùng cookie.') : '',
          };
        },
      },
      text: `Try each setting. With an exact origin, your app works and other sites are blocked. A wildcard with cookies is refused by browsers.

CORS is **not** a server-side security feature: tools like curl ignore it. Your API still needs authentication.`,
      key: 'Allow a short list of exact origins. Never reflect whatever Origin header arrives.',
    },
  ],
};

const reach = {
  id: 'a11y-i18n-responsive',
  title: 'Accessibility, i18n & Responsive Design',
  mins: 6,
  summary: 'One page, many users: screen readers, other languages, small screens and old browsers.',
  learn: ['Semantic HTML and ARIA', 'Internationalization vs localization', 'Responsive layouts', 'Browser compatibility'],
  metrics: [{ id: 'reach', label: 'Users who can use it' }],
  nodes: {
    page: { t: 'doc', x: 50, y: 50, label: 'One page' },
    sr: { t: 'user', x: 14, y: 20, label: 'Screen reader user' },
    vi: { t: 'user', x: 86, y: 20, label: 'Vietnamese user', sub: 'vi-VN, ₫' },
    ph: { t: 'phone', x: 14, y: 80, label: 'Small phone', sub: '360 px wide' },
    old: { t: 'browser', x: 86, y: 80, label: 'Older browser' },
  },
  steps: [
    {
      title: 'Accessibility', tag: 'Reach', show: ['page', 'sr'], flows: [['page', 'sr', 'res']], m: { reach: '+15% of people' },
      text: `About one in six people has a disability. **Semantic HTML** (real buttons, headings, labels, alt text) lets screen readers and keyboards work for free. ARIA fills the gaps for custom widgets.

Accessibility is also a design system concern: colour contrast, focus states and motion settings belong in shared components.`,
    },
    {
      title: 'Internationalization', tag: 'Reach', add: ['vi'], flows: [['page', 'sr', 'res'], ['page', 'vi', 'res']],
      notes: [{ x: 30, y: 74, text: 'i18n: build so text/format can change\nl10n: actually translate for vi-VN', w: 360 }],
      text: `**i18n** means building so text, dates, numbers and currency can change without code changes: no hard-coded strings, flexible layouts for longer words, right-to-left support.

**l10n** is the translation itself. "1,234.5" in English is "1.234,5" in Vietnamese.`,
    },
    {
      title: 'Responsive and compatible', tag: 'Reach', add: ['ph', 'old'], notes: [],
      flows: [['page', 'sr', 'res'], ['page', 'vi', 'res'], ['page', 'ph', 'res'], ['page', 'old', 'res']],
      m: { reach: ['Everyone', 'good'] },
      text: `**Responsive design** uses fluid grids and media queries so one page fits a 360 px phone and a 4K screen. Design mobile-first.

**Browser compatibility**: decide which browsers you support, use feature detection, and add polyfills only where needed.`,
      key: 'Front-end system design is not only performance. It is making one codebase work for every user and every device.',
    },
  ],
};

export default {
  id: 'm03',
  title: 'Front-end System Design',
  level: 1,
  blurb: 'Rendering strategies, web performance, offline support, CORS, and building for every user.',
  lessons: [rendering, perf, offline, cors, reach],
  quiz: [
    { q: 'A docs site changes once a week and must load fast worldwide. Best rendering strategy?', o: ['Client-side rendering', 'Server-side rendering on every request', 'Static generation served from a CDN', 'Render in a web worker'], a: 2, e: 'Build once at deploy time, serve from the edge. Nothing to compute per visit.' },
    { q: 'What does a service worker let you do?', o: ['Run SQL in the browser', 'Intercept network requests and answer from a cache, even offline', 'Speed up the CPU', 'Bypass CORS'], a: 1, e: 'It is a programmable proxy in the browser, used for offline support, caching strategies and push.' },
    { q: 'Your frontend on app.shop.com can’t read responses from api.shop.com. Why?', o: ['DNS is broken', 'They are different origins and the API sends no CORS headers', 'HTTPS is required', 'The API is down'], a: 1, e: 'Different hosts are different origins. The API must allow the frontend’s origin via Access-Control-Allow-Origin.' },
    { q: 'Which change mainly improves "later" in fewer/smaller/later?', o: ['Brotli compression', 'Lazy-loading images below the fold', 'HTTP/2', 'Converting images to WebP'], a: 1, e: 'Lazy loading delays work until it is needed, so the first screen loads sooner.' },
    { q: 'A heavy JSON parse freezes the page for 2 seconds. Best fix?', o: ['Move it to a web worker', 'Add a CDN', 'Use SSR', 'Increase cache TTL'], a: 0, e: 'Web workers run on a background thread, so the UI thread stays free to respond to input.' },
  ],
};
