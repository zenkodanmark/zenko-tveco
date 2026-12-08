export type SoftrDriveJob = { folderId: string; name: string; rel: string; kind: "AS" | "ER" | "TF" | "KS" };

export function softrDriveJobs(): SoftrDriveJob[] {
  return [];
}
export function softrKsDriveJobs() {
  return [] as SoftrDriveJob[];
}
