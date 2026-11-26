import { NextResponse } from "next/server";

import { isAiConfigured } from "@/lib/ai/provider";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    status: "ok",
    phase: 7,
    supabaseConfigured: isSupabaseConfigured(),
    aiConfigured: isAiConfigured(),
  });
}
