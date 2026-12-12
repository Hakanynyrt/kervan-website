// Types of glb-units.mjs (plain JS so check-dist.mjs runs without a build step).
export interface Glb {
  json: Record<string, unknown> & { nodes?: Record<string, unknown>[] };
  bin: Buffer | null;
}
export function readGlb(buf: Buffer): Glb;
export function writeGlb(glb: Glb): Buffer;
export function bounds(json: Glb['json']): [number[], number[]];
export function extent(json: Glb['json']): number;
export function unitless(buf: Buffer): Buffer;
export function unitProblems(buf: Buffer): string[];
