// What is in the scene, in build order. Bump `rev` when a part is reworked:
// pages that are already open will rebuild just that part in front of the viewer.
import sea from './parts/sea.js';
import island from './parts/island.js';
import lighthouse from './parts/lighthouse.js';
import garden from './parts/garden.js';
import cottage from './parts/cottage.js';
import jetty from './parts/jetty.js';
import boat from './parts/boat.js';
import { walker, sitter } from './parts/people.js';
import { gulls, weather } from './parts/sky-life.js';

export default [
  { id: 'sea', rev: 2, make: sea },
  { id: 'island', rev: 3, make: island },
  { id: 'lighthouse', rev: 2, make: lighthouse },
  { id: 'garden', rev: 2, make: garden },
  { id: 'cottage', rev: 2, make: cottage },
  { id: 'jetty', rev: 2, make: jetty },
  { id: 'boat', rev: 2, make: boat },
  { id: 'walker', rev: 1, make: walker },
  { id: 'sitter', rev: 1, make: sitter },
  { id: 'gulls', rev: 2, make: gulls },
  { id: 'weather', rev: 1, make: weather },
];
