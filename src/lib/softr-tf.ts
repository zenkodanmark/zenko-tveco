import type { Tf } from "./types";

export function softrTfReports(): Tf[] {
  return [];
}
export function ensureSoftrTf<T>(state: T): T {
  return state;
}
export function hydrateSoftrTf(tf: Tf): Tf {
  return tf;
}
