import type { Employee, Role } from "./types";

export const EMPLOYEES: Employee[] = [
  { id: "emp-ole", name: "Ole", role: "mester", language: "da", pin: "1307", initials: "OL" },
  { id: "emp-emilia", name: "Emilia", role: "mester", language: "da", pin: "2580", initials: "EM" },
];

export function isCrewRole(role: Role) {
  return role === "svend" || role === "laerling";
}

export function isMasterRole(role: Role) {
  return role === "mester";
}

export const MASTER_IDS = ["emp-ole", "emp-emilia"] as const;
