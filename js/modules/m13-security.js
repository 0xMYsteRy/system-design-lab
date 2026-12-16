import { table } from '../util.js';
import { tx } from '../i18n.js';

const AUTHN_VI = {
  session: 'Server lưu session; cookie chỉ giữ một ID ngẫu nhiên. Dễ thu hồi (xóa session). Cần kho dùng chung khi scale ngang.',
  jwt: 'Token có chữ ký chứa user ID và hạn dùng. Server nào cũng kiểm tra chữ ký mà không cần tra cứu. Khó thu hồi sớm: để chúng sống ngắn (5–15 phút) kèm refresh token.',
  oauth: 'Người dùng đăng nhập ở identity provider; app của bạn nhận ID token (họ là ai) và access token. Bạn không lưu mật khẩu nào. Dùng authorization-code flow với PKCE.',
};
const AUTHN = {
  session: { name: 'Server sessions', show: ['u', 'app', 'ss'], flows: [['u', 'app', 'req', { edge: { label: 'cookie: sid=8f2…' } }], ['app', 'ss', 'read']], note: 'Server stores the session; the cookie holds only a random ID. Easy to revoke (delete the session). Needs a shared store when scaled out.', revoke: ['Instant', 'good'], lookup: ['Store lookup per request', 'warn'] },
  jwt: { name: 'JWT access token', show: ['u', 'app'], flows: [['u', 'app', 'req', { edge: { label: 'Authorization: Bearer eyJ…' } }]], note: 'A signed token carrying user ID and expiry. Any server verifies the signature without a lookup. Hard to revoke early: keep them short-lived (5–15 min) with refresh tokens.', revoke: ['Waits for expiry', 'warn'], lookup: ['None (verify signature)', 'good'] },
  oauth: { name: 'OAuth 2.0 / OIDC login', show: ['u', 'app', 'idp'], flows: [['u', 'idp', 'req', { edge: { label: '1. log in at Google' } }], ['idp', 'u', 'res', { edge: { label: '2. auth code' } }], ['app', 'idp', 'req', { rate: 0.5, edge: { label: '3. code → tokens' } }], ['u', 'app', 'req', { rate: 0.6 }]], note: 'Users log in at an identity provider; your app gets an ID token (who they are) and an access token. No passwords stored by you. Use the authorization-code flow with PKCE.', revoke: ['Via provider', 'good'], lookup: ['Token verify', 'good'] },
};
const authn = {
  id: 'authentication',
  title: 'Authentication: Sessions, JWT & OAuth',
  mins: 9,
  summary: 'Proving who the user is: passwords done right, sessions vs tokens, and delegating login to an identity provider.',
  learn: ['Storing passwords safely', 'Session cookies vs JWTs', 'OAuth 2.0 and OpenID Connect', 'MFA'],
  metrics: [{ id: 'kind', label: 'Method' }, { id: 'revoke', label: 'Revoking access' }, { id: 'lookup', label: 'Per-request cost' }],
  nodes: {
    u: { t: 'user', x: 10, y: 50, label: 'User' },
    app: { t: 'server', x: 46, y: 50, label: 'Your API' },
    ss: { t: 'cache', x: 82, y: 50, label: 'Session store' },
    idp: { t: 'shield', x: 46, y: 14, label: 'Identity provider', sub: 'Google, Auth0, Cognito' },
    pw: { t: 'db', x: 82, y: 84, label: 'users table', sub: 'bcrypt hashes' },
  },
  steps: [
    {
      title: 'Passwords: never store them', tag: 'Basics', show: ['u', 'app', 'pw'],
      flows: [['u', 'app', 'req', { edge: { label: 'email + password' } }], ['app', 'pw', 'read', { edge: { label: 'compare hash' } }]],
      notes: [{ x: 2, y: 4, title: 'Store this, not the password', text: '$2b$12$Qx…  (bcrypt / argon2id)\nslow on purpose + unique salt\n+ MFA for anything important', w: 330 }],
      m: { kind: 'Password', revoke: '—', lookup: '—' },
      text: `**Authentication** answers "who are you?". If you handle passwords, store only a **slow, salted hash** (bcrypt, scrypt or Argon2), never the password itself and never a fast hash like SHA-256.

Add rate limiting on login, breach-password checks and **multi-factor authentication**. Better still, let a dedicated identity provider handle it.`,
    },
    {
      title: 'Lab: sessions, JWT or OAuth', tag: 'Lab',
      lab: {
        title: 'After login, the user proves identity with…',
        controls: [{ id: 'k', type: 'select', label: 'Method', options: Object.entries(AUTHN).map(([k, v]) => [k, v.name]), value: 'session' }],
        run(v) { const A = AUTHN[v.k]; return { show: A.show, flows: A.flows, m: { kind: A.name, revoke: A.revoke, lookup: A.lookup }, out: tx(A.note, AUTHN_VI[v.k]) }; },
      },
      text: `After login, every request must carry proof. A **session cookie** holds a random ID that the server looks up. A **JWT** holds signed claims that any server can verify alone. **OAuth 2.0 / OpenID Connect** hands the login to a provider like Google.

Cookies should be **HttpOnly, Secure, SameSite**. Never put JWTs in localStorage if you can avoid it: XSS can steal them.`,
      key: 'Authentication = who you are. Authorization (next lesson) = what you may do. Don’t mix them up.',
    },
  ],
};

const authz = {
  id: 'authorization',
  title: 'Authorization: RBAC, ABAC & “Invoice 1043”',
  mins: 7,
  summary: 'Checking what a logged-in user may do, and the most common access-control bug on the web.',
  learn: ['Role-based access control', 'Attribute-based access control', 'IDOR: insecure direct object references', 'Least privilege'],
  metrics: [{ id: 'req', label: 'Request' }, { id: 'res', label: 'Result' }],
  nodes: {
    a: { t: 'user', x: 10, y: 30, label: 'Alice', sub: 'Acme Corp' },
    m: { t: 'user', x: 10, y: 74, label: 'Mallory', sub: 'Evil Ltd' },
    api: { t: 'server', x: 44, y: 50, label: 'Invoice API' },
    pol: { t: 'shield', x: 44, y: 14, label: 'Policy check', sub: 'owner == caller.org?' },
    inv: { t: 'doc', x: 82, y: 50, label: 'Invoice 1043', sub: 'belongs to Acme' },
  },
  steps: [
    {
      title: 'Lab: change one number', tag: 'Lab', show: ['a', 'm', 'api', 'inv'],
      lab: {
        title: 'The API',
        controls: [{ id: 'check', type: 'toggle', label: 'API checks the invoice belongs to the caller’s company', value: false }],
        run(v) {
          return {
            show: v.check ? ['a', 'm', 'api', 'inv', 'pol'] : ['a', 'm', 'api', 'inv'],
            flows: [['a', 'api', 'req', { rate: 0.6 }], ['api', 'a', 'res', { rate: 0.6 }], ['m', 'api', 'req', { rate: 0.8, edge: { label: 'GET /invoices/1043' } }], v.check ? ['api', 'm', 'fail', { rate: 0.8 }] : ['api', 'm', 'res', { rate: 0.8 }], ['api', 'inv', 'read'], ...(v.check ? [['api', 'pol', 'ctrl', { rate: 0.6 }]] : [])],
            state: { inv: v.check ? 'ok' : 'bad', m: v.check ? undefined : 'hot' },
            m: { req: 'Mallory: GET /invoices/1043', res: v.check ? ['403 Forbidden', 'good'] : ['200 OK: data leaked!', 'bad'] },
            out: v.check ? tx('Every object access checks ownership, not just “is logged in”.', 'Mọi lần truy cập đối tượng đều kiểm tra quyền sở hữu, không chỉ “đã đăng nhập”.') : tx('This is <b>IDOR</b> (broken object-level authorization), the #1 API security risk in the OWASP API Top 10.', 'Đây là <b>IDOR</b> (lỗi phân quyền mức đối tượng), rủi ro bảo mật API số 1 trong OWASP API Top 10.'),
          };
        },
      },
      text: `Mallory is logged in to her own company account. She changes the URL from /invoices/2210 to /invoices/1043 and reads Acme's invoice, because the API only checked that she was logged in.

Turn on the ownership check. Every request that touches an object must check the caller may access **that** object.`,
      key: 'Being logged in is not permission. Check authorization on every object, on the server, every time.',
    },
    {
      title: 'RBAC and ABAC', tag: 'Models', lab: null, show: ['a', 'api', 'pol', 'inv'],
      flows: [['a', 'api', 'req'], ['api', 'pol', 'ctrl'], ['api', 'inv', 'read']], state: {},
      notes: [{ x: 60, y: 76, title: 'Two models', text: 'RBAC: role “accountant” → read invoices\nABAC: allow if user.org == invoice.org\n      AND time in office hours', w: 380 }],
      m: { req: '—', res: '—' },
      text: `**RBAC** (role-based) gives users roles, and roles get permissions: simple and auditable. **ABAC** (attribute-based) evaluates rules over attributes of user, resource and context: flexible for multi-tenant apps.

Centralise policies (OPA, Cedar, a shared library) instead of scattering \`if\` checks. Apply **least privilege** to people, services and API keys alike.`,
    },
  ],
};

const crypto = {
  id: 'encryption-secrets',
  title: 'Encryption, Hashing, TLS & Secrets',
  mins: 9,
  summary: 'Symmetric and asymmetric encryption, hashing, how TLS certificates are trusted, and where secrets should live.',
  learn: ['Symmetric vs asymmetric encryption', 'Hashing and integrity', 'TLS certificates and certificate authorities', 'Encryption at rest, KMS and secrets managers'],
  metrics: [{ id: 'topic', label: 'Topic' }, { id: 'use', label: 'Used for' }],
  nodes: {
    a: { t: 'browser', x: 10, y: 50, label: 'Browser' },
    s: { t: 'server', x: 54, y: 50, label: 'shop.com server', sub: 'certificate + private key' },
    ca: { t: 'shield', x: 54, y: 14, label: 'Certificate authority', sub: 'Let’s Encrypt' },
    kms: { t: 'key', x: 88, y: 16, label: 'KMS', sub: 'master keys' },
    vault: { t: 'lock', x: 88, y: 50, label: 'Secrets manager', sub: 'DB password, API keys' },
    db: { t: 'db', x: 88, y: 84, label: 'Database', sub: 'encrypted at rest' },
  },
  steps: [
    {
      title: 'Symmetric, asymmetric, hashing', tag: 'Basics', show: [],
      notes: [{ x: 4, y: 8, title: 'Symmetric (AES)', text: 'one shared key locks + unlocks\nfast; for bulk data\nproblem: how to share the key?', w: 290 }, { x: 36, y: 8, title: 'Asymmetric (RSA, ECC)', text: 'public key encrypts / verifies\nprivate key decrypts / signs\nslow; for key exchange + signatures', w: 320 }, { x: 70, y: 8, title: 'Hashing (SHA-256)', text: 'one-way fingerprint\nsame input → same hash\nchecks integrity; not encryption', w: 280 }],
      m: { topic: 'Crypto building blocks', use: '—' },
      text: `**Symmetric** encryption uses one secret key: fast, used for nearly all data. **Asymmetric** encryption uses a key pair: anyone can encrypt with the public key, only the private key can decrypt, and signatures prove who sent something.

**Hashing** is one-way: it proves data wasn't changed (integrity), and with slow salted hashes it protects passwords.`,
    },
    {
      title: 'TLS and certificates', tag: 'In practice', show: ['a', 's', 'ca'], notes: [],
      flows: [['ca', 's', 'ctrl', { rate: 0.3, edge: { label: 'signs certificate' } }], ['a', 's', 'ctrl', { edge: { label: 'handshake' } }], ['s', 'a', 'ctrl'], ['a', 's', 'req', { rate: 0.6 }]],
      m: { topic: 'TLS', use: 'Encryption in transit' },
      text: `HTTPS combines both: during the handshake the server presents a **certificate** (its public key, signed by a **certificate authority** your browser already trusts). Asymmetric crypto agrees a session key; then fast symmetric encryption protects the traffic.

The CA's signature is what stops an attacker from pretending to be shop.com. Automate certificate renewal; expired certificates are a classic outage.`,
    },
    {
      title: 'At rest, KMS and secrets', tag: 'In practice', show: ['s', 'kms', 'vault', 'db'],
      flows: [['s', 'vault', 'read', { edge: { label: 'fetch at startup' } }], ['db', 'kms', 'ctrl', { rate: 0.4, edge: { label: 'unwrap data key' } }], ['s', 'db', 'read', { rate: 0.6 }]],
      m: { topic: 'Keys & secrets', use: 'Encryption at rest' },
      text: `Encrypt disks, databases and backups **at rest**. A **KMS** holds master keys in hardware and never reveals them; it wraps the data keys that do the actual encryption (envelope encryption).

Passwords and API keys belong in a **secrets manager** (Vault, AWS Secrets Manager), fetched at runtime with short-lived credentials, never in code, Git or container images.`,
      key: 'Encrypt in transit (TLS) and at rest (KMS). Keep secrets out of code, rotate them, and audit who reads them.',
    },
  ],
};

const ATT_VI = {
  xss: 'Script của kẻ tấn công chạy trong trình duyệt người khác qua nội dung không được escape (một bình luận chứa &lt;script&gt;). Escape mọi thứ bạn hiển thị; dùng CSP và cookie HttpOnly.',
  sqli: 'Đầu vào như <code>\' OR 1=1 --</code> làm thay đổi câu truy vấn. Không bao giờ dựng SQL bằng nối chuỗi; luôn dùng tham số / ORM.',
  csrf: 'Một site khác khiến trình duyệt nạn nhân gửi request kèm cookie của họ. Cookie SameSite=Lax/Strict và token chống CSRF chặn được.',
  ddos: 'Lũ traffic từ rất nhiều máy. Hấp thụ ở edge (CDN, anycast, lọc sạch), rate limit theo client, và cắt bớt tải có kiểm soát.',
};
const ATT = {
  xss: { name: 'Cross-site scripting (XSS)', def: 'Escape output + Content-Security-Policy', note: 'Attacker’s script runs in other users’ browsers via unescaped content (a comment containing &lt;script&gt;). Escape everything you render; use CSP and HttpOnly cookies.' },
  sqli: { name: 'SQL injection', def: 'Parameterised queries', note: 'Input like <code>\' OR 1=1 --</code> changes the query. Never build SQL by string concatenation; always use parameters / an ORM.' },
  csrf: { name: 'Cross-site request forgery (CSRF)', def: 'SameSite cookies + CSRF tokens', note: 'Another site makes the victim’s browser send a request with their cookies. SameSite=Lax/Strict cookies and anti-CSRF tokens stop it.' },
  ddos: { name: 'DDoS', def: 'CDN/WAF + rate limits + autoscaling', note: 'Floods of traffic from many machines. Absorb at the edge (CDN, anycast, scrubbing), rate-limit per client, and shed load gracefully.' },
};
const attacks = {
  id: 'common-attacks',
  title: 'Common Attacks: XSS, SQLi, CSRF, DDoS',
  mins: 8,
  summary: 'The classic web attacks, what they exploit, and the defence that stops each one.',
  learn: ['XSS', 'SQL injection', 'CSRF', 'DoS and DDoS; defence in depth'],
  metrics: [{ id: 'att', label: 'Attack' }, { id: 'res', label: 'Outcome' }],
  nodes: {
    att: { t: 'user', x: 10, y: 50, label: 'Attacker' },
    waf: { t: 'shield', x: 34, y: 50, label: 'WAF / CDN', sub: 'edge filtering' },
    app: { t: 'server', x: 62, y: 50, label: 'App' },
    db: { t: 'db', x: 88, y: 50, label: 'Database' },
    v: { t: 'user', x: 88, y: 14, label: 'Victim user' },
  },
  steps: [
    {
      title: 'Lab: attack and defend', tag: 'Lab', show: ['att', 'app', 'db', 'v'],
      lab: {
        title: 'Scenario',
        controls: [{ id: 'a', type: 'select', label: 'Attack', options: Object.entries(ATT).map(([k, v]) => [k, v.name]), value: 'sqli' }, { id: 'd', type: 'toggle', label: 'Defence enabled', value: false }],
        run(v) {
          const A = ATT[v.a];
          const show = v.a === 'ddos' && v.d ? ['att', 'waf', 'app', 'db'] : ['att', 'app', 'db', 'v'];
          const f = v.a === 'ddos'
            ? (v.d ? [['att', 'waf', 'req', { rate: 4 }], ['waf', 'app', 'req', { rate: 0.6 }]] : [['att', 'app', 'req', { rate: 4 }]])
            : v.a === 'sqli' ? [['att', 'app', 'req', { edge: { label: "id=1' OR 1=1--" } }], v.d ? ['app', 'att', 'fail'] : ['app', 'db', 'read', { rate: 1.5 }], ...(v.d ? [] : [['db', 'att', 'res', { rate: 1.5, noEdge: true }]])]
            : v.a === 'xss' ? [['att', 'app', 'write', { edge: { label: 'comment: <script>' } }], ['app', 'v', v.d ? 'res' : 'fail', { rate: 0.8 }]]
            : [['att', 'v', 'req', { rate: 0.6, edge: { label: 'hidden form' } }], ['v', 'app', v.d ? 'fail' : 'write', { rate: 0.6 }]];
          const broken = !v.d;
          return {
            show, flows: f,
            state: v.a === 'ddos' ? { app: broken ? 'bad' : undefined } : v.a === 'sqli' ? { db: broken ? 'bad' : undefined } : { v: broken ? 'bad' : undefined },
            m: { att: A.name, res: broken ? ['Attack succeeds', 'bad'] : ['Blocked by: ' + A.def, 'good'] },
            out: tx(A.note, ATT_VI[v.a]),
          };
        },
      },
      text: `Pick each attack with the defence off, then on. **SQL injection** abuses string-built queries. **XSS** injects script into pages other users view. **CSRF** tricks a logged-in browser into sending a request. **DDoS** simply overwhelms you.`,
    },
    {
      title: 'Defence in depth', tag: 'Principles', lab: null, show: ['att', 'waf', 'app', 'db'],
      flows: [['att', 'waf', 'req', { rate: 2 }], ['waf', 'app', 'req', { rate: 0.6 }], ['app', 'db', 'read', { rate: 0.6 }]],
      notes: [{ x: 4, y: 74, title: 'Security habits', text: 'least privilege · validate input · encrypt data\naudit logging · patch dependencies · secrets out of code', w: 470 }],
      m: { att: 'Layered defences', res: '—' },
      text: `No single control is enough. Layer them: edge filtering, authentication, authorization on every object, input validation, parameterised queries, output escaping, encryption, least privilege for every service, **audit logs**, and regular security updates.

If one layer fails, the next one still stands.`,
      key: 'Assume every layer can be breached and make sure the next one limits the damage.',
    },
  ],
};

export default {
  id: 'm13',
  title: 'Security',
  level: 2,
  blurb: 'Authentication, authorization and IDOR, encryption and secrets, and the classic attacks.',
  lessons: [authn, authz, crypto, attacks],
  quiz: [
    { q: 'How should passwords be stored?', o: ['Encrypted with AES', 'Hashed with SHA-256', 'Hashed with a slow, salted algorithm like bcrypt or Argon2', 'In plain text behind a firewall'], a: 2, e: 'Slow salted hashes make stolen hashes very expensive to crack.' },
    { q: 'A user changes /orders/501 to /orders/502 and sees someone else’s order. This is…', o: ['XSS', 'CSRF', 'IDOR / broken object-level authorization', 'DDoS'], a: 2, e: 'The API didn’t check that the object belongs to the caller.' },
    { q: 'Main drawback of long-lived JWTs?', o: ['They are slow to verify', 'They are hard to revoke before they expire', 'They need a database lookup', 'They can’t hold a user ID'], a: 1, e: 'A stateless token stays valid until expiry; keep them short-lived with refresh tokens.' },
    { q: 'The defence against SQL injection is…', o: ['A CDN', 'Parameterised queries', 'Longer passwords', 'HTTPS'], a: 1, e: 'Parameters keep data separate from SQL code.' },
    { q: 'Where should a database password live?', o: ['In the Git repo', 'In a secrets manager, fetched at runtime', 'In the Docker image', 'In a code comment'], a: 1, e: 'Secrets managers control access, rotation and auditing.' },
  ],
};
