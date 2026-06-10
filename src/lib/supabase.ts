import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Penmark only ever talks to Supabase from the server, using the service-role
// key. This bypasses Row Level Security and is NEVER exposed to the browser.
// (Students stay anonymous; all reads/writes go through server actions.)

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let cached: SupabaseClient | null = null;

export function supabaseAdmin(): SupabaseClient {
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment."
    );
  }
  if (!cached) {
    cached = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cached;
}

export const STORAGE_BUCKET = "submissions"; // student handwritten work
export const QUESTION_BUCKET = "questions"; // teacher question images + voice notes
