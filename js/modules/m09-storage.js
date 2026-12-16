import { pct, table, grade, bytes } from '../util.js';
import { tx } from '../i18n.js';

const types = {
  id: 'storage-types',
  title: 'Block, File & Object Storage',
  mins: 7,
  summary: 'Three ways to store bytes, and why almost all user uploads end up in object storage.',
  learn: ['Block storage (disks/volumes)', 'File storage (shared file systems)', 'Object storage (S3-style buckets)', 'Distributed file systems'],
  metrics: [{ id: 'kind', label: 'Storage type' }, { id: 'access', label: 'Accessed as' }, { id: 'best', label: 'Best for' }],
  nodes: {
    app: { t: 'server', x: 14, y: 50, label: 'App server' },
    blk: { t: 'disk', x: 54, y: 18, label: 'Block volume', sub: 'EBS, local SSD' },
    fs: { t: 'doc', x: 54, y: 50, label: 'File share', sub: 'NFS, EFS' },
    obj: { t: 'storage', x: 54, y: 82, label: 'Object store', sub: 'S3, GCS, R2' },
    app2: { t: 'server', x: 88, y: 50, label: 'Other servers' },
  },
  steps: [
    {
      title: 'Block storage', tag: 'Type 1', show: ['app', 'blk'], flows: [['app', 'blk', 'write'], ['blk', 'app', 'read']],
      m: { kind: 'Block', access: 'Raw disk, one machine', best: 'Databases, OS disks' },
      text: `**Block storage** looks like a raw hard drive attached to one machine. The operating system puts a file system on it. It is fast and low-latency, which is why databases run on it.

Usually only one server mounts it at a time, and you pay for the size you provision, used or not.`,
    },
    {
      title: 'File storage', tag: 'Type 2', show: ['app', 'fs', 'app2'], flows: [['app', 'fs', 'write'], ['app2', 'fs', 'read']],
      m: { kind: 'File', access: 'Folders & paths, shared', best: 'Shared config, legacy apps' },
      text: `**File storage** is a shared file system over the network: folders and paths that many servers can mount at once (NFS, SMB, AWS EFS).

Convenient for apps that expect a normal file system, but it gets slow and expensive at very large scale.`,
    },
    {
      title: 'Object storage', tag: 'Type 3', show: ['app', 'obj', 'app2'], flows: [['app', 'obj', 'write', { edge: { label: 'PUT /photos/abc.jpg' } }], ['app2', 'obj', 'read']],
      m: { kind: 'Object', access: 'HTTP API: key → blob', best: ['Photos, video, backups', 'good'] },
      notes: [{ x: 2, y: 4, title: 'Object store', text: 'flat namespace: bucket + key\nPUT / GET / DELETE over HTTP\n11 nines durability, ~unlimited size\ncheap; ~10-100 ms latency', w: 320 }],
      text: `**Object storage** keeps whole files ("objects") under a key in a bucket, accessed over HTTP. It scales almost without limit, keeps several copies across datacenters, and is cheap per gigabyte.

You can't edit part of an object in place, and latency is higher than a local disk. For user uploads, backups, logs and media, it's the default choice.`,
      key: 'Database for structured data, object storage for blobs, block storage underneath databases.',
    },
    {
      title: 'Distributed file systems', tag: 'Beyond', show: ['app', 'blk', 'fs', 'obj'], flows: [['app', 'blk', 'write', { rate: 0.5 }], ['app', 'fs', 'write', { rate: 0.5 }], ['app', 'obj', 'write', { rate: 0.5 }]],
      m: { kind: 'All three', access: '—', best: '—' },
      text: `Systems like **HDFS** and Google's **GFS/Colossus** split huge files into chunks (e.g. 128 MB) spread over many machines, with a metadata server tracking where each chunk lives.

They power big-data processing. Object stores are built on the same ideas: chunking, replication and a metadata layer.`,
    },
  ],
};

/* ---------- RAID ---------- */
const DISKS = ['d0', 'd1', 'd2', 'd3'];
const LEVELS = {
  0: { name: 'RAID 0 – striping', roles: ['data A1', 'data A2', 'data A3', 'data A4'], usable: 1, tol: 0, read: '4×', write: '4×' },
  1: { name: 'RAID 1 – mirroring', roles: ['data', 'mirror', 'mirror', 'mirror'], usable: 0.25, tol: 3, read: '4×', write: '1×' },
  5: { name: 'RAID 5 – distributed parity', roles: ['A1 · B1 · Cp', 'A2 · Bp · C1', 'A3 · B2 · C2', 'Ap · B3 · C3'], usable: 0.75, tol: 1, read: '3×', write: 'slower (parity)' },
  6: { name: 'RAID 6 – double parity', roles: ['A1 · Bp · Cq', 'A2 · Bq · C1', 'Ap · B1 · C2', 'Aq · B2 · Cp'], usable: 0.5, tol: 2, read: '2×', write: 'slowest' },
  10: { name: 'RAID 10 – mirror + stripe', roles: ['stripe 1', 'stripe 1 mirror', 'stripe 2', 'stripe 2 mirror'], usable: 0.5, tol: 1, read: '4×', write: '2×' },
};
const raid = {
  id: 'raid',
  title: 'RAID Levels',
  mins: 9,
  summary: 'Combine disks for speed, safety, or both. Fail disks yourself and see which levels survive.',
  learn: ['Striping vs mirroring vs parity', 'RAID 0, 1, 5, 6, 10', 'Capacity vs fault tolerance', 'Rebuild time, hot spares, and why RAID is not a backup'],
  metrics: [{ id: 'lvl', label: 'Level' }, { id: 'cap', label: 'Usable capacity' }, { id: 'tol', label: 'Disk failures survived' }, { id: 'state', label: 'Array status' }],
  nodes: {
    ctl: { t: 'gpu', x: 50, y: 16, label: 'RAID controller', sub: '4 × 4 TB disks' },
    ...Object.fromEntries(DISKS.map((d, i) => [d, { t: 'disk', x: 17 + i * 22, y: 66, label: 'Disk ' + (i + 1), sub: '' }])),
  },
  steps: [
    {
      title: 'Why combine disks?', tag: 'Concept', show: ['ctl', ...DISKS], flows: DISKS.map((d) => ['ctl', d, 'write', { rate: 0.6 }]),
      set: Object.fromEntries(DISKS.map((d, i) => [d, { sub: '4 TB' }])),
      m: { lvl: '—', cap: '16 TB raw', tol: '—', state: 'OK' },
      text: `A single disk eventually fails, and it has limited speed. **RAID** (Redundant Array of Independent Disks) combines several disks so they act as one, using three tricks:

- **Striping**: split data across disks so they work in parallel (speed)
- **Mirroring**: write identical copies (safety)
- **Parity**: store a checksum that can rebuild any one lost disk (safety, cheaper than mirroring)`,
    },
    {
      title: 'Lab: fail some disks', tag: 'Lab',
      lab: {
        title: 'Array',
        controls: [
          { id: 'lv', type: 'select', label: 'RAID level', options: [[0, 'RAID 0'], [1, 'RAID 1'], [5, 'RAID 5'], [6, 'RAID 6'], [10, 'RAID 10']], value: 5 },
          { id: 'f1', type: 'toggle', label: 'Disk 1 fails', value: false },
          { id: 'f2', type: 'toggle', label: 'Disk 2 fails', value: false },
          { id: 'f3', type: 'toggle', label: 'Disk 3 fails', value: false },
        ],
        run(v) {
          const L = LEVELS[v.lv];
          const failed = [v.f1, v.f2, v.f3, false];
          const nf = failed.filter(Boolean).length;
          let ok;
          if (v.lv === 10) ok = !(failed[0] && failed[1]) && !(failed[2] && failed[3]);
          else ok = nf <= L.tol;
          const set = {}, state = {};
          DISKS.forEach((d, i) => { set[d] = { sub: L.roles[i] }; if (failed[i]) state[d] = 'down'; });
          state.ctl = ok ? (nf ? 'hot' : undefined) : 'bad';
          set.ctl = { badge: ok ? (nf ? 'degraded' : 'healthy') : 'DATA LOST', badgeCls: ok ? (nf ? 'warn' : 'ok') : 'bad' };
          return {
            set, state,
            flows: DISKS.map((d, i) => ['ctl', d, failed[i] ? 'fail' : 'write', { rate: 0.6 }]),
            m: { lvl: L.name, cap: [(16 * L.usable) + ' TB', L.usable < 0.5 ? 'warn' : 'good'], tol: String(L.tol) + (v.lv === 10 ? ' (1 per mirror pair)' : ''), state: ok ? (nf ? ['Degraded: rebuild now', 'warn'] : ['Healthy', 'good']) : ['Array lost', 'bad'] },
            out: table([[tx('Read speed', 'Tốc độ đọc'), L.read], [tx('Write speed', 'Tốc độ ghi'), tx(L.write, { 'slower (parity)': 'chậm hơn (parity)', slowest: 'chậm nhất' }[L.write])], [tx('Usable', 'Dùng được'), pct(L.usable)]]),
          };
        },
      },
      text: `Pick a level and fail disks one by one. **RAID 0** is fastest and uses all space, but one failure loses everything. **RAID 1** mirrors: very safe, little capacity. **RAID 5** survives one failure using parity, **RAID 6** survives two.

**RAID 10** mirrors pairs and stripes across them: fast and safe, the common choice for databases. Try failing disks 1 and 2 (same pair) versus 1 and 3.`,
      key: 'RAID 0: speed only. RAID 1/10: safety by copies. RAID 5/6: safety by parity, cheaper but slower writes and long rebuilds.',
    },
    {
      title: 'Rebuilds, spares and backups', tag: 'Practice', lab: null, state: { d1: 'down', ctl: 'hot' },
      set: { ctl: { badge: 'rebuilding 37%', badgeCls: 'warn' } },
      flows: [['d0', 'ctl', 'read', { rate: 0.6 }], ['d2', 'ctl', 'read', { rate: 0.6 }], ['d3', 'ctl', 'read', { rate: 0.6 }]],
      notes: [{ x: 4, y: 84, text: 'Rebuilding a 16 TB disk can take a day or more, and stresses the others.', w: 560, cls: 'warn' }],
      text: `After a failure the array runs **degraded** and must rebuild onto a replacement. Big disks take many hours, and the extra load can make a second disk fail. A **hot spare** starts the rebuild automatically.

Use enterprise disks, monitor disk health (SMART), and plan for rebuild time. And remember: RAID protects against disk failure, **not** against deletion, corruption or ransomware. You still need backups.`,
    },
    {
      title: 'Beyond RAID: replicas & erasure coding', tag: 'At scale', state: {}, set: { ctl: { badge: null } },
      flows: DISKS.map((d) => ['ctl', d, 'write', { rate: 0.6 }]),
      text: `Hardware or software RAID protects one machine. Large systems protect data **across machines and datacenters** instead: store 3 full replicas, or use **erasure coding** (like RAID 6 generalized: split into 10 data + 4 parity chunks on 14 different servers).

Erasure coding gives high durability with about 1.4× overhead instead of 3×, which is how object stores stay cheap.`,
    },
  ],
};

const upload = {
  id: 'media-uploads',
  title: 'Uploading & Serving Media',
  mins: 7,
  summary: 'Presigned URLs, background processing and a CDN: the standard pipeline for user photos and video.',
  learn: ['Why not upload through your app servers', 'Presigned URLs', 'Async processing (thumbnails, transcoding)', 'Serving through a CDN'],
  metrics: [{ id: 'app', label: 'App server bandwidth' }, { id: 'time', label: 'Upload path' }],
  nodes: {
    u: { t: 'phone', x: 9, y: 50, label: 'Phone' },
    api: { t: 'server', x: 36, y: 22, label: 'API server' },
    obj: { t: 'storage', x: 64, y: 50, label: 'Object store', sub: 'raw/' },
    q: { t: 'queue', x: 64, y: 86, label: 'Queue' },
    w: { t: 'worker', x: 90, y: 86, label: 'Transcoder', sub: 'thumbs, 720p, 1080p' },
    cdn: { t: 'cdn', x: 36, y: 82, label: 'CDN' },
    db: { t: 'db', x: 90, y: 22, label: 'Metadata DB' },
  },
  steps: [
    {
      title: 'Uploading through the API', tag: 'Problem', show: ['u', 'api', 'obj'],
      flows: [['u', 'api', 'write', { rate: 2, size: 8 }], ['api', 'obj', 'write', { rate: 2, size: 8 }]],
      state: { api: 'hot' }, m: { app: ['All upload bytes', 'bad'], time: 'Phone → API → storage' },
      text: `The phone sends a 50 MB video to your API server, which then forwards it to object storage. Your app servers spend their bandwidth and memory shuffling bytes, and slow mobile uploads tie up connections for minutes.`,
    },
    {
      title: 'Presigned URLs', tag: 'Fix', add: ['db'], state: {},
      flows: [['u', 'api', 'req', { rate: 0.6, edge: { label: '1. ask to upload' } }], ['api', 'u', 'res', { rate: 0.6 }], ['u', 'obj', 'write', { rate: 2, size: 8, edge: { label: '2. PUT directly' } }], ['api', 'db', 'write', { rate: 0.4 }]],
      m: { app: ['Tiny JSON only', 'good'], time: 'Phone → storage directly' },
      text: `The API checks the user is allowed, then returns a **presigned URL**: a short-lived link that lets the phone PUT one specific object directly into the bucket.

The heavy bytes never touch your servers. Large files can use multipart upload so a dropped connection resumes instead of restarting.`,
    },
    {
      title: 'Process in the background', tag: 'Pipeline', add: ['q', 'w'],
      flows: [['u', 'obj', 'write', { rate: 1.2, size: 8 }], ['obj', 'q', 'async', { edge: { label: 'upload event' } }], ['q', 'w', 'async'], ['w', 'obj', 'write', { rate: 0.8 }], ['w', 'db', 'write', { rate: 0.5, edge: { label: 'status: ready' } }]],
      text: `When the upload lands, the bucket emits an event onto a **queue**. Workers pick it up to make thumbnails, transcode video into several resolutions, scan for malware, and mark the post ready.

The user gets an instant "uploading… processing" response instead of waiting for transcoding.`,
    },
    {
      title: 'Serve from the edge', tag: 'Pipeline', add: ['cdn'],
      flows: [['cdn', 'u', 'read', { rate: 2.4 }], ['cdn', 'obj', 'miss', { rate: 0.3 }], ['u', 'api', 'req', { rate: 0.6 }], ['api', 'db', 'read', { rate: 0.6 }]],
      m: { app: ['Metadata only', 'good'], time: 'Views from CDN' },
      text: `Views are served by a **CDN** in front of the bucket, with long cache times (the files never change; a new version gets a new key). The API only returns metadata and URLs.

This pipeline (presign → direct upload → event → workers → CDN) is the backbone of every photo and video app.`,
      key: 'Keep big bytes off your app servers: direct upload in, CDN out, workers in between.',
    },
  ],
};

export default {
  id: 'm09',
  title: 'Storage',
  level: 2,
  blurb: 'Block vs file vs object storage, a RAID failure lab, and the media upload pipeline.',
  lessons: [types, raid, upload],
  quiz: [
    { q: 'Where should user-uploaded photos usually be stored?', o: ['In the database as BLOBs', 'On the app server’s local disk', 'In object storage, with the URL in the database', 'In the cache'], a: 2, e: 'Object storage is cheap, durable and scalable for blobs; the DB keeps metadata.' },
    { q: 'Which RAID level survives any two disk failures?', o: ['RAID 0', 'RAID 5', 'RAID 6', 'RAID 10'], a: 2, e: 'RAID 6 keeps two independent parity blocks.' },
    { q: 'Why is RAID not a backup?', o: ['It is too slow', 'It copies deletions and corruption instantly to all disks', 'It only works on SSDs', 'It needs a hot spare'], a: 1, e: 'RAID protects against hardware failure, not against bad writes, deletion or ransomware.' },
    { q: 'What is a presigned URL for?', o: ['Caching HTML', 'Letting a client upload or download one object directly from storage, for a limited time', 'Encrypting the database', 'DNS failover'], a: 1, e: 'The API authorizes once; the bytes then go straight between client and bucket.' },
  ],
};
