import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseServiceConfig } from "@/lib/env.server";

/**
 * Service-role client. Bypasses RLS. Only use from trusted server code such as
 * migrations tooling, background jobs and the RLS test harness. Never import
 * this module from a client component or a route that echoes results without
 * authorization checks.
 */
export function createSupabaseServiceClient(): SupabaseClient {
  const { url, serviceRoleKey } = requireSupabaseServiceConfig();
  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
