// What is in the scene, in build order. Bump `rev` when a part is reworked:
// pages that are already open will rebuild just that part in front of the viewer.
import sea from './parts/sea.js';
import island from './parts/island.js';
import lighthouse from './parts/lighthouse.js';
import garden from './parts/garden.js';
import cottage from './parts/cottage.js';
import jetty from './parts/jetty.js';
import boat from './parts/boat.js';
import { gulls, clouds } from './parts/sky-life.js';

export default [
  { id: 'sea', rev: 1, make: sea },
  { id: 'island', rev: 1, make: island },
  { id: 'lighthouse', rev: 1, make: lighthouse },
  { id: 'garden', rev: 1, make: garden },
  { id: 'cottage', rev: 1, make: cottage },
  { id: 'jetty', rev: 1, make: jetty },
  { id: 'boat', rev: 1, make: boat },
  { id: 'clouds', rev: 1, make: clouds },
  { id: 'gulls', rev: 1, make: gulls },
];
