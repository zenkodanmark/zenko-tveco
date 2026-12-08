import type { FieldItem, Slip } from "./types";

export function softrAsSlips(): Slip[] {
  return [];
}
export function softrAsFieldItems(): FieldItem[] {
  return [];
}
export function ensureSoftrAs<T>(state: T): T {
  return state;
}
export function hydrateSoftrSlip(slip: Slip): Slip {
  return slip;
}
