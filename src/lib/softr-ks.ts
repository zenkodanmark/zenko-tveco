import type { KsPhoto, KsReport } from "./types";

export function softrKsPhotos(): KsPhoto[] {
  return [];
}
export function softrKsReports(): KsReport[] {
  return [];
}
export function ensureSoftrKs<T>(state: T): T {
  return state;
}
export function hydrateSoftrReport(report: KsReport): KsReport {
  return report;
}
