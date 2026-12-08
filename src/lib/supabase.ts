import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { CLOUD_ON } from "./firm";

/** Public Supabase config. The secret key never lives in this file or anywhere in the client bundle. */
export const SB_URL = "https://jauggqxhemjnbxoxkpeh.supabase.co";
export const SB_ANON = "sb_publishable_GDFhOi3Ek3XmECz2NHQC0g_3qPvPC93";
export const SB_BUCKET = "plads";

let browserClient: SupabaseClient | null = null;

type SbError = { message: string } | null;
type SbResult = { data: unknown; error: SbError; count: number; status: number; statusText: string };

function chain(result: SbResult) {
  const pending = Promise.resolve(result);
  const proxy: unknown = new Proxy(pending, {
    get(target, prop, receiver) {
      if (prop === "then" || prop === "catch" || prop === "finally") {
        return Reflect.get(target, prop, receiver);
      }
      if (prop === "maybeSingle" || prop === "single") {
        return () => chain({ ...result, data: null });
      }
      return () => proxy;
    },
  });
  return proxy;
}

/** Reads stay empty. Table writes do not leave the browser. Storage refuses so filer ikke lander i Tveco-spanden. */
function cloudOffClient(): SupabaseClient {
  const rows: SbResult = { data: [], error: null, count: 0, status: 200, statusText: "OK" };
  const storage: SbResult = {
    data: null,
    error: { message: "Tveco gemmer ikke filer i Tveco-skyen" },
    count: 0,
    status: 0,
    statusText: "offline",
  };
  return {
    from() {
      return chain(rows);
    },
    storage: {
      from() {
        return chain(storage);
      },
    },
  } as unknown as SupabaseClient;
}

/** Anon/publishable client. Safe in the browser. Secret key is never used here. */
export function supabase(): SupabaseClient {
  if (!CLOUD_ON) return cloudOffClient();
  if (!browserClient) {
    browserClient = createClient(SB_URL, SB_ANON, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  return browserClient;
}

export function sbPublicUrl(path: string) {
  return `${SB_URL}/storage/v1/object/public/${SB_BUCKET}/${String(path).replace(/^\/+/, "")}`;
}

export function sbSafeSegment(s: string) {
  return String(s || "x")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "x";
}

export function isSupabaseFile(id?: string | null) {
  if (!id) return false;
  return id.includes("supabase.co") || id.startsWith("sb:") || id.startsWith(`${SB_BUCKET}/`);
}

export function sbFileSrc(id?: string | null) {
  if (!id) return "";
  if (id.startsWith("http://") || id.startsWith("https://")) return id;
  if (id.startsWith("sb:")) return sbPublicUrl(id.slice(3));
  if (id.startsWith(`${SB_BUCKET}/`)) return sbPublicUrl(id.slice(SB_BUCKET.length + 1));
  return "";
}