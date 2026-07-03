import "server-only";
import { createClient } from "@supabase/supabase-js";

// Server-only Supabase client using the service role key. This key bypasses Row
// Level Security, which is fine here because the whole app is gated behind a
// single password (see middleware.ts) and no client code ever talks to Supabase
// directly — every read/write goes through a server action or route handler.
export function getSupabaseServerClient() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables. See README.md for setup."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  });
}
