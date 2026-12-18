import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  import.meta.env?.VITE_SUPABASE_URL || "https://iwrmqdjbgsvtuawrgvog.supabase.co";
const SUPABASE_ANON_KEY =
  import.meta.env?.VITE_SUPABASE_ANON_KEY ||
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3cm1xZGpiZ3N2dHVhd3Jndm9nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MTI1NzYsImV4cCI6MjExMzE4ODU3Nn0.ad-8qoyu5Jg0CYWUs2zvzCSB6eGceLaO0yi5z9cVDx4";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

/**
 * Inserts a row into a public Supabase table without chaining .select()
 * so INSERT-only RLS policies succeed cleanly.
 */
export async function insertRecord(table, payload) {
  const { error } = await supabase.from(table).insert(payload);
  if (error) {
    throw new Error(error.message || "Unable to save inquiry right now.");
  }
  return { ok: true };
}
