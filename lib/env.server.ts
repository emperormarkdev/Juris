import "server-only";

import { z } from "zod";

const serviceSchema = z.object({
  url: z.string().url(),
  serviceRoleKey: z.string().min(20),
});

export type SupabaseServiceConfig = z.infer<typeof serviceSchema>;

export function getSupabaseServiceConfig(): SupabaseServiceConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) return null;

  const parsed = serviceSchema.safeParse({ url, serviceRoleKey });
  return parsed.success ? parsed.data : null;
}

export function requireSupabaseServiceConfig(): SupabaseServiceConfig {
  const config = getSupabaseServiceConfig();
  if (!config) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL must be set for this server-only operation.",
    );
  }
  return config;
}
