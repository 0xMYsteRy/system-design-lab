import m01 from './modules/m01-approach.js';
import m02 from './modules/m02-estimation.js';
import m03 from './modules/m03-frontend.js';
import m04 from './modules/m04-scaling.js';
import m05 from './modules/m05-load-balancing.js';
import m06 from './modules/m06-cdn.js';
import m07 from './modules/m07-caching.js';
import m08 from './modules/m08-hashing.js';
import m09 from './modules/m09-storage.js';
import m10 from './modules/m10-databases.js';
import m11 from './modules/m11-architecture.js';
import m12 from './modules/m12-communication.js';
import m13 from './modules/m13-security.js';
import m14 from './modules/m14-lld.js';
import m15 from './modules/m15-reliability.js';
import m16 from './modules/m16-observability.js';
import m17 from './modules/m17-distributed.js';
import m18 from './modules/m18-data-processing.js';
import m19 from './modules/m19-shipping.js';
import m20 from './modules/m20-multi-region.js';
import m21 from './modules/m21-expert.js';
import m22 from './modules/m22-case-studies.js';
import m23 from './modules/m23-more-case-studies.js';

export const LEVELS = [
  { id: 1, name: 'Beginner', title: 'Foundations', blurb: 'How requests travel, how to estimate, and the first tools for growing past one server.' },
  { id: 2, name: 'Intermediate', title: 'Core building blocks', blurb: 'Caches, databases, queues, APIs and security: the parts every real system is built from.' },
  { id: 3, name: 'Advanced', title: 'Distributed systems', blurb: 'Failure, agreement, data pipelines and running many regions: what changes when there is no single machine.' },
  { id: 4, name: 'Expert', title: 'Staff-level topics', blurb: 'Blast-radius control, tail latency and serving AI models at scale.' },
  { id: 5, name: 'Case studies', title: 'Whole systems', blurb: 'Put it all together: full designs from requirements to scaling, easy to hard.' },
];

export const MODULES = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14, m15, m16, m17, m18, m19, m20, m21, m22, m23]
  .map((m, i) => ({ ...m, code: 'M' + String(i + 1).padStart(2, '0') }));

export const ALL_LESSONS = MODULES.flatMap((m) => m.lessons);
const idx = new Map();
MODULES.forEach((m) => m.lessons.forEach((l, i) => idx.set(l.id, { lesson: l, module: m, index: i })));
export const findLesson = (id) => idx.get(id);
export const findModule = (id) => MODULES.find((m) => m.id === id);
