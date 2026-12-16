# System Design Lab

**Learn system design by watching systems run.** An interactive course where every idea is a living isometric diagram: step through it, watch requests flow, break things on purpose, and drag sliders to see what changes.

**Live site:** https://0xmystery.github.io/system-design-lab/

## What's inside

- **23 modules · 84 lessons**, from your first server to staff-level topics
- **70 hands-on labs**: sliders, toggles and buttons that change the diagram live (load balancer algorithm races, hash ring with virtual nodes, RAID failures, retry storms, Raft elections, saga rollbacks, adaptive bitrate…)
- **110 quiz questions** with explanations, and a "Làm lại từ đầu" restart button
- **Cheatsheet**: latency numbers, sizes, availability nines, "which one do I pick?", failure modes, interview timing
- Progress saved in your browser, ⌘K search, 3 colour themes (warm beige study palette by default, white, dark), keyboard shortcuts (← → step, R replay, Space pause)

## Curriculum

| Level | Modules |
|---|---|
| 🟢 Beginner | How to approach a design · Back-of-the-envelope estimation · Front-end system design · Scaling · Load balancing · CDNs |
| 🟡 Intermediate | Caching · Consistent hashing · Storage & RAID · Databases (SQL/NoSQL, indexes, storage engines, ACID, replication, sharding, CAP, IDs) · Architecture patterns · Communication (REST/gRPC/GraphQL, queues, pub/sub, real-time) · Security · Design principles & LLD |
| 🟠 Advanced | Reliability · Observability · Distributed systems (Raft, sagas, clocks, CRDTs) · Data processing · Shipping safely · Multi-region & DR |
| 🔴 Expert | Cells & shuffle sharding · Tail latency · Serving LLMs |
| 🟣 Case studies | URL shortener · News feed · Chat · Video streaming · Ticket booking · Ride-hailing · Rate limiter · Notifications · Search autocomplete · Web crawler · Key-value store · Payments |

## Run locally

No build step. Any static server works:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Project structure

```
index.html            app shell
css/style.css         styles (light + dark)
js/app.js             router, home, lesson player, labs, quizzes, search
js/engine.js          SVG diagram renderer + packet animation
js/curriculum.js      module list and levels
js/modules/*.js       one file per module: lessons, steps, labs, quiz
js/cheatsheet.js      cheatsheet data
```

## Writing a lesson

Each lesson is plain data. Nodes are placed on a 100 × 100 grid; each step says which nodes to show and which flows to animate. Steps inherit from the previous step, so you only write what changes.

```js
{
  id: 'my-lesson', title: 'My Lesson', mins: 5,
  summary: 'One line.', learn: ['…'],
  metrics: [{ id: 'lat', label: 'Latency' }],
  nodes: {
    u:  { t: 'users',  x: 10, y: 50, label: 'Users' },
    db: { t: 'db',     x: 80, y: 50, label: 'Database' },
  },
  steps: [
    { title: 'Step one', show: ['u', 'db'],
      flows: [['u', 'db', 'req'], ['db', 'u', 'res']],
      m: { lat: '20 ms' }, text: 'Markdown-ish text.', key: 'Key idea.' },
    { title: 'A lab', lab: {
        controls: [{ id: 'n', label: 'Load', min: 1, max: 100, value: 10 }],
        run: (v) => ({ m: { lat: v.n * 2 + ' ms' }, state: { db: v.n > 80 ? 'bad' : undefined } }),
      } },
  ],
}
```

Flow kinds: `req`, `res`, `read`, `write`, `async`, `fail`, `hit`, `miss`, `data`, `ctrl`. Node states: `hot`, `bad`, `ok`, `down`, `dim`, `focus`, `new`.

## Credits

Interaction style inspired by animated system-design explainers; topic coverage informed by *Foundations of System Design* and common interview curricula. All diagrams and text in this repo are original.
