import "server-only";

import { z } from "zod";

const serviceSchema = z.object({
  url: z.string().url(),
  secretKey: z.string().min(20),
});

export type SupabaseServiceConfig = z.infer<typeof serviceSchema>;

export function getSupabaseServiceConfig(): SupabaseServiceConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !secretKey) return null;

  const parsed = serviceSchema.safeParse({ url, secretKey });
  return parsed.success ? parsed.data : null;
}

export function requireSupabaseServiceConfig(): SupabaseServiceConfig {
  const config = getSupabaseServiceConfig();
  if (!config) {
    throw new Error(
      "SUPABASE_SECRET_KEY and NEXT_PUBLIC_SUPABASE_URL must be set for this server-only operation.",
    );
  }
  return config;
}
