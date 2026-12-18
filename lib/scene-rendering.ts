import type { WebGLRenderer } from 'three';
// The Three.js renderer owns this mutable resource; React state is not changed.
export function refreshStaticShadows(renderer:WebGLRenderer){renderer.shadowMap.needsUpdate=true;}
