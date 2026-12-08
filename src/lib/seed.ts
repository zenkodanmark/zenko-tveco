import type {
  Assignment,
  CalEvent,
  ChatMessage,
  ControlPoint,
  DayLog,
  DocFolder,
  DocHit,
  Employee,
  Entrepreneur,
  GpsFix,
  InvoicePack,
  Issue,
  KsPhoto,
  KsReport,
  MaterialNeed,
  MemoryNote,
  PlanBlock,
  Project,
  SiteDoc,
  Slip,
  Tf,
  Todo,
  YardLog,
  FieldItem,
} from "./types";
import { OSVALDO_DATALON } from "./datalon-osvaldo.ts";
import { snippetFromCorpus } from "./udbud-corpus.ts";
import { controlPointsFromUdbud } from "./udbud-plan.ts";
import { MASTER_IDS } from "./crew.ts";

export { EMPLOYEES, isCrewRole, isMasterRole, MASTER_IDS } from "./crew.ts";


export const FIRM = "Tveco";
export const FIRM_LINE = "Arkonagade 10, 4 · 1726 København V";
export const COMPANY_LINE = "Bygning · Marine";
export const FIRM_MAIL = "zenko.danmark@gmail.com";
export const FIRM_CVR = "33045069";
export const FIRM_PHONE = "23 23 23 83";

export const PROJECTS: Project[] = [];

export const ASSIGNMENTS: Assignment[] = [];

export const PROJECT_ALIASES: Record<string, string> = {};

export function canonicalProjectId(id: string) {
  return PROJECT_ALIASES[id] ?? id;
}

export function projectById(id: string) {
  const cid = canonicalProjectId(id);
  return PROJECTS.find((p) => p.id === cid) ?? PROJECTS[0]!;
}

export function seedFix(projectId: string, at: string, jitter = 0): GpsFix {
  const p = projectById(projectId);
  if (!p) {
    return { lat: 0, lng: 0, accuracyM: null, altitudeM: null, heading: null, speedMps: null, at, source: "unknown" };
  }
  return {
    lat: p.lat + jitter * 0.00002,
    lng: p.lng + jitter * 0.00003,
    accuracyM: 8 + Math.abs(jitter),
    altitudeM: null,
    heading: null,
    speedMps: null,
    at,
    source: "device",
  };
}

export function seedPhoto(opts: {
  id: string;
  projectId: string;
  employeeId: string;
  employeeName: string;
  takenAt: string;
  floor: string;
  room: string;
  point: string;
  jitter?: number;
}): KsPhoto {
  const p = projectById(opts.projectId);
  const j = opts.jitter ?? 0;
  return {
    id: opts.id,
    dataUrl: "",
    takenAt: opts.takenAt,
    floor: opts.floor,
    room: opts.room,
    point: opts.point,
    gpsLabel: p.name,
    lat: p.lat + j * 0.00002,
    lng: p.lng + j * 0.00003,
    accuracyM: 8 + Math.abs(j),
    gpsSource: "device",
    projectId: p.id,
    projectName: p.name,
    employeeId: opts.employeeId,
    employeeName: opts.employeeName,
    originalName: `KS-${opts.point.replace(".", "")}-${opts.id}.jpg`,
    mimeType: "image/jpeg",
    deviceLabel: "felt",
    recognized: opts.point === "div" ? "div" : "plan",
  };
}

export const CONTROL_PLAN: ControlPoint[] = [];

function ksPoint(
  code: string,
  title: string,
  hint: string,
  qcScope: string,
  method: string,
  criteria: string,
  extra: { controlType: string; extent: string; process: string },
): ControlPoint {
  return { code, title, hint, qcScope, method, criteria, ...extra };
}

export const HILLEROD_KS: ControlPoint[] = [];

export function controlPlanFor(projectId?: string): ControlPoint[] {
  if (projectId === "job-hillerodsholm") return HILLEROD_KS;
  if (!projectId) return CONTROL_PLAN;
  const fromUdbud = controlPointsFromUdbud(projectId);
  if (fromUdbud.length) return fromUdbud;
  return [];
}

export function findControlPoint(code: string, projectId?: string): ControlPoint | undefined {
  if (code === "div") return DIV_POINT;
  return controlPlanFor(projectId).find((p) => p.code === code) ?? CONTROL_PLAN.find((p) => p.code === code) ?? HILLEROD_KS.find((p) => p.code === code);
}

export const DIV_POINT: ControlPoint = {
  code: "div",
  title: "Div. KS",
  hint: "Ukendt eller ekstra arbejde. Mester klassificerer.",
  qcScope: "Billeder der ikke matcher kontrolplanen.",
  method: "Mester vurderer.",
  criteria: "Mester sætter rigtigt KS-punkt.",
  controlType: "Mester",
  extent: "—",
  process: "Div.",
};

export const DOCS: DocHit[] = [];

export const FOLDERS: { id: DocFolder; label: string }[] = [
  { id: "meetings", label: "Byggemøder" },
  { id: "invoice", label: "Faktura" },
  { id: "comms", label: "Kommunikation" },
  { id: "drawings", label: "Tegninger" },
  { id: "udbud", label: "Udbud" },
];

export const SEED_DOCS: SiteDoc[] = [];

export const SEED_ISSUES: Issue[] = [];

export const SEED_SLIPS: Slip[] = [];

export const SEED_FIELD_ITEMS: FieldItem[] = [];

export const SEED_TFS: Tf[] = [];

export const SEED_ENTS: Entrepreneur[] = [];

export const SEED_PACKS: InvoicePack[] = [];

export const SEED_KS_REPORTS: KsReport[] = [];

export const FLOORS = ["Stuen", "1. sal", "2. sal", "Kælder", "Tag"] as const;
export const ROOMS = ["Facade øst", "Facade vest", "Gavl nord", "Gavl syd", "Trappe", "Sokkel", "Altan", "Skorsten"] as const;

export function crewOnJob(projectId: string, employees: Employee[], assignments: Assignment[]) {
  const ids = new Set(assignments.filter((a) => a.projectId === projectId).map((a) => a.employeeId));
  return employees
    .filter((e) => ids.has(e.id))
    .sort((a, b) => {
      const rank = (id: string) => (id === "emp-ole" ? 0 : id === "emp-federico" ? 1 : 100);
      const ra = rank(a.id);
      const rb = rank(b.id);
      if (ra !== rb) return ra - rb;
      return a.name.localeCompare(b.name, "da");
    });
}

export function ensureMastersOnJobs(state: { projects: Project[]; assignments: Assignment[] }) {
  const have = new Set(state.assignments.map((a) => `${a.employeeId}|${a.projectId}`));
  const extra: Assignment[] = [];
  for (const p of state.projects) {
    if (p.status !== "active") continue;
    for (const id of MASTER_IDS) {
      const k = `${id}|${p.id}`;
      if (have.has(k)) continue;
      extra.push({ employeeId: id, projectId: p.id });
      have.add(k);
    }
  }
  if (extra.length) state.assignments = [...state.assignments, ...extra];
  return state;
}

export function copenhagenDate(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(d);
}
export function copenhagenTime(iso: string) {
  return new Intl.DateTimeFormat("da-DK", { timeZone: "Europe/Copenhagen", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}
export function copenhagenDateTime(iso: string) {
  return new Intl.DateTimeFormat("da-DK", { timeZone: "Europe/Copenhagen", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}
export function dayKey(employeeId: string, date = copenhagenDate()) {
  return `${employeeId}:${date}`;
}
export function hoursWorked(
  log: {
    checkInAt: string | null;
    checkOutAt: string | null;
    pauseMinutes: number;
    pauseStartedAt: string | null;
    payrollMinutes?: number;
  },
  now = Date.now(),
) {
  if (typeof log.payrollMinutes === "number") return log.payrollMinutes / 60;
  if (!log.checkInAt) return 0;
  const end = log.checkOutAt ? new Date(log.checkOutAt).getTime() : now;
  let pause = log.pauseMinutes;
  if (log.pauseStartedAt) pause += (now - new Date(log.pauseStartedAt).getTime()) / 60000;
  return Math.max(0, (end - new Date(log.checkInAt).getTime()) / 3600000 - pause / 60);
}

export function suggestKsPoint(text: string, projectId?: string) {
  const q = text.toLowerCase();
  if (projectId === "job-hillerodsholm") {
    if (/altan|balkon|hul i mur|reparation/.test(q)) return "5.4";
    if (/fils|vange|puds/.test(q)) return "5.5";
    if (/inddæk|inddaek|skorsten/.test(q)) return "5.7";
    if (/binder|iboring|ø4|rustfri/.test(q)) return "5.6";
    if (/tag|vinge|tegl.?36/.test(q)) return "5.8";
    if (/omfug|udfræs|kkh|trykket|fuge/.test(q)) return "5.7";
    if (/hulmur|indblæs|stenuld|lambda|isol/.test(q)) return "5.3";
    if (/demonter|rens/.test(q)) return "5.2";
    if (/opmur|hul/.test(q)) return "5.4";
    if (/slut|finish|rengøring/.test(q)) return "6.1";
    return "5.3";
  }
  if (/isol|mineraluld|flexibatts|190/.test(q)) return "3.1";
  if (/membran|sokkel|fugt/.test(q)) return "5.1";
  if (/fuge|fugning/.test(q)) return "2.2";
  if (/overligger|hea/.test(q)) return "4.1";
  if (/afdæk|afdaek|regn/.test(q)) return "6.1";
  return "2.1";
}

const DOC_STOP = new Set([
  "hvilken",
  "hvilket",
  "hvilke",
  "hvem",
  "hvad",
  "hvor",
  "hvordan",
  "hvorfor",
  "er",
  "en",
  "et",
  "den",
  "det",
  "de",
  "og",
  "i",
  "på",
  "til",
  "af",
  "for",
  "med",
  "som",
  "der",
  "jeg",
  "vi",
  "du",
  "man",
  "skal",
  "kan",
  "må",
  "leverer",
  "levere",
  "bruge",
  "bruges",
  "the",
  "a",
  "an",
  "of",
  "in",
  "on",
  "to",
  "qué",
  "que",
  "cuál",
  "cual",
  "quién",
  "quien",
  "el",
  "la",
  "los",
  "las",
]);

export function docTokens(q: string): string[] {
  return q
    .toLowerCase()
    .replace(/[?.,!;:()«»""]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 1 && !DOC_STOP.has(w));
}

function scoreDoc(d: DocHit, words: string[]): number {
  const title = d.title.toLowerCase();
  const blob = `${d.title} ${d.excerpt} ${d.keywords.join(" ")}`.toLowerCase();
  let score = 0;
  for (const w of words) {
    if (d.keywords.some((k) => k === w || (k.length >= 4 && (k.includes(w) || (w.length >= 5 && w.includes(k)))))) score += 5;
    else if (title.includes(w)) score += 4;
    else if (blob.includes(w)) score += 1;
  }
  return score;
}

export function searchDocs(q: string, projectId?: string): DocHit[] {
  const words = docTokens(q);
  if (!words.length) return [];
  if (projectId && projectId !== "job-hillerodsholm") return [];
  return DOCS.map((d) => ({ d, score: scoreDoc(d, words) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.d);
}

export function answerDocs(q: string, projectId?: string): { hit: DocHit; line: string } | null {
  if (projectId) {
    const local = snippetFromCorpus(projectId, q);
    if (local) {
      const hit: DocHit = { id: `udbud-${local.name}`, title: local.title, page: local.page, excerpt: local.excerpt, keywords: [] };
      return { hit, line: `${local.excerpt} (${local.name})` };
    }
  }
  const hits = searchDocs(q, projectId);
  if (hits.length) {
    const hit = hits[0]!;
    return { hit, line: `${hit.excerpt} (${hit.title}, ${hit.page})` };
  }
  if (!projectId) return null;
  const words = docTokens(q);
  if (!words.length) return null;
  const planHit = controlPlanFor(projectId).find((p) => {
    const blob = `${p.code} ${p.title} ${p.hint} ${p.criteria} ${p.qcScope}`.toLowerCase();
    return words.some((w) => blob.includes(w));
  });
  if (!planHit) return null;
  const hit: DocHit = {
    id: `plan-${planHit.code}`,
    title: `${planHit.code} ${planHit.title}`,
    page: "kontrolplan",
    excerpt: `${planHit.hint} ${planHit.criteria}`,
    keywords: [],
  };
  return { hit, line: `${planHit.code} ${planHit.title}: ${planHit.hint} ${planHit.criteria}` };
}


export const SEED_TODOS: Todo[] = [];
export const SEED_NOTES: MemoryNote[] = [];

const PLAN_AT = "2026-09-04T09:20:00.000Z";
function seedPlan(id: string, employeeId: string, projectId: string, title: string, start: string, end: string): PlanBlock {
  return { id, employeeId, projectId, title, start, end, createdAt: PLAN_AT, createdBy: "emp-ole", source: "bot" };
}

export const SEED_PLANS: PlanBlock[] = [];

const WEEK37_JOB_IDS = ["job-soren-privat", "job-klostergaarden", "job-provestenen"] as const;

export function ensureBotWeek37(state: { projects: Project[]; assignments: Assignment[]; plans: PlanBlock[] }) {
  const haveId = new Set(state.projects.map((p) => p.id));
  const haveName = new Set(state.projects.map((p) => p.name.toLowerCase()));
  for (const p of PROJECTS) {
    if (!WEEK37_JOB_IDS.includes(p.id as (typeof WEEK37_JOB_IDS)[number])) continue;
    if (haveId.has(p.id) || haveName.has(p.name.toLowerCase())) continue;
    state.projects = [p, ...state.projects];
    haveId.add(p.id);
  }
  const aKey = (a: Assignment) => `${a.employeeId}|${a.projectId}`;
  const haveA = new Set(state.assignments.map(aKey));
  for (const a of ASSIGNMENTS) {
    if (!WEEK37_JOB_IDS.includes(a.projectId as (typeof WEEK37_JOB_IDS)[number]) && !(a.employeeId === "emp-marius" && a.projectId === "job-islevvaenge") && !(a.employeeId === "emp-alex" && a.projectId === "job-islevvaenge")) {
      continue;
    }
    if (haveA.has(aKey(a))) continue;
    state.assignments = [...state.assignments, a];
    haveA.add(aKey(a));
  }
  const pKey = (b: PlanBlock) => `${b.employeeId}|${b.start}|${b.end}|${b.projectId}|${b.title}`;
  const haveP = new Set(state.plans.map(pKey));
  for (const b of SEED_PLANS) {
    if (haveP.has(pKey(b))) continue;
    state.plans = [...state.plans, b];
    haveP.add(pKey(b));
  }
  return state;
}

type PidRow = { projectId?: string };

function aliasNameTarget(name: string): string | null {
  const n = name.toLowerCase();
  if (/ruskær|ruskaer/.test(n)) return "job-kaerhuset";
  if (/strandvej/.test(n) && !/prøvesten|provesten/.test(n)) return "job-provestenen";
  return null;
}

function patchPid(rows: unknown, remap: (id: string) => string) {
  if (!Array.isArray(rows)) return;
  for (const row of rows) {
    if (!row || typeof row !== "object" || !("projectId" in row)) continue;
    const r = row as PidRow;
    if (typeof r.projectId === "string") r.projectId = remap(r.projectId);
  }
}

export function mergeAliasJobs(state: { projects: Project[]; assignments: Assignment[]; [key: string]: unknown }) {
  const kaer =
    state.projects.find((p) => p.id === "job-kaerhuset" || /^kærhuset|^kaerhuset/i.test(p.name)) ??
    PROJECTS.find((p) => p.id === "job-kaerhuset");
  const prove =
    state.projects.find((p) => p.id === "job-provestenen" || /prøvesten|provesten/i.test(p.name)) ??
    PROJECTS.find((p) => p.id === "job-provestenen");
  if (kaer && !state.projects.some((p) => p.id === kaer.id)) state.projects = [kaer, ...state.projects];
  if (prove && !state.projects.some((p) => p.id === prove.id)) state.projects = [prove, ...state.projects];
  const kaerId = kaer?.id ?? "job-kaerhuset";
  const proveId = prove?.id ?? "job-provestenen";

  const map: Record<string, string> = {
    "job-strandvejen": proveId,
    "job-ruskaer": kaerId,
  };
  const drop = new Set<string>();
  for (const p of state.projects) {
    const to = PROJECT_ALIASES[p.id] ? (p.id === "job-ruskaer" ? kaerId : p.id === "job-strandvejen" ? proveId : PROJECT_ALIASES[p.id]) : aliasNameTarget(p.name);
    if (to && to !== p.id) {
      map[p.id] = to;
      drop.add(p.id);
    }
  }
  const remap = (id: string) => map[id] ?? PROJECT_ALIASES[id] ?? id;

  const seedProve = PROJECTS.find((p) => p.id === "job-provestenen")!;
  const seedKaer = PROJECTS.find((p) => p.id === "job-kaerhuset")!;
  state.projects = state.projects
    .filter((p) => !drop.has(p.id))
    .map((p) => {
      if (p.id === proveId || /prøvesten|provesten/i.test(p.name)) {
        return {
          ...p,
          address: seedProve.address,
          lat: seedProve.lat,
          lng: seedProve.lng,
          brief: seedProve.brief,
        };
      }
      if (p.id === kaerId || /^kærhuset|^kaerhuset/i.test(p.name)) {
        return { ...p, brief: seedKaer.brief };
      }
      return p;
    });

  const patch = (rows: unknown) => patchPid(rows, remap);
  patch(state.plans);
  patch(state.todos);
  patch(state.issues);
  patch(state.slips);
  patch(state.tfs);
  patch(state.ents);
  patch(state.packs);
  patch(state.ksReports);
  patch(state.docs);
  patch(state.notes);
  patch(state.cal);
  patch(state.chats);
  patch(state.threads);
  patch(state.logs);
  if (Array.isArray(state.fieldItems)) {
    for (const item of state.fieldItems) {
      if (!item || typeof item !== "object") continue;
      const row = item as PidRow & { projectName?: string };
      if (row.projectId) row.projectId = remap(row.projectId);
      if (row.projectName && /strandvej/i.test(row.projectName)) row.projectName = seedProve.name;
      if (row.projectName && /ruskær|ruskaer/i.test(row.projectName)) row.projectName = seedKaer.name;
    }
  }
  if (state.days && typeof state.days === "object") {
    for (const d of Object.values(state.days as Record<string, DayLog>)) {
      d.projectId = remap(d.projectId);
      for (const ph of d.photos ?? []) {
        ph.projectId = remap(ph.projectId);
        if (/strandvej/i.test(ph.projectName)) ph.projectName = seedProve.name;
        if (/ruskær|ruskaer/i.test(ph.projectName)) ph.projectName = seedKaer.name;
      }
    }
  }

  const seen = new Set<string>();
  state.assignments = state.assignments
    .map((a) => ({ ...a, projectId: remap(a.projectId) }))
    .filter((a) => {
      const k = `${a.employeeId}|${a.projectId}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

  const remapKeys = (rec: unknown) => {
    if (!rec || typeof rec !== "object") return rec;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rec as Record<string, unknown>)) out[remap(k)] = v;
    return out;
  };
  if (state.inboxFolders) state.inboxFolders = remapKeys(state.inboxFolders);
  if (state.driveMaps) state.driveMaps = remapKeys(state.driveMaps);
  return state;
}

export const SEED_CAL: CalEvent[] = [];
export const SEED_CHATS: ChatMessage[] = [];

export const SEED_NEEDS: MaterialNeed[] = [];
export const SEED_LOGS: YardLog[] = [];

export function seedTodayDays(): Record<string, DayLog> {
  if (!PROJECTS.length) return {};
  return seedOsvaldoDatalon(copenhagenDate());
}

function seedOsvaldoDatalon(today: string): Record<string, DayLog> {
  const out: Record<string, DayLog> = {};
  for (const row of OSVALDO_DATALON) {
    if (row.date === today) continue;
    const start = `${row.date}T05:00:00.000Z`;
    const end = new Date(new Date(start).getTime() + row.minutes * 60_000).toISOString();
    out[dayKey("emp-osvaldo", row.date)] = {
      employeeId: "emp-osvaldo",
      date: row.date,
      projectId: row.projectId,
      checkInAt: start,
      checkOutAt: end,
      pauseStartedAt: null,
      pauseMinutes: 0,
      photos: [],
      gpsInside: true,
      checkInGps: seedFix(row.projectId, start, 0),
      checkOutGps: seedFix(row.projectId, end, 1),
      demoGps: false,
      status: "exported",
      workNote: row.note,
      source: "datalon",
      payrollMinutes: row.minutes,
      payrollNo: row.payrollNo,
      doubleBooked: row.doubleBooked,
    };
  }
  return out;
}
