import "server-only";

import { redirect } from "next/navigation";

import {
  getSessionContext,
  hasCompletedOnboarding,
  type PartialSessionContext,
  type SessionContext,
} from "@/lib/auth/server";
import type { UserRole } from "@/lib/db/types";

export async function requireSessionContext(): Promise<SessionContext> {
  const context = await getSessionContext();
  if (!context) redirect("/sign-in");
  if (!hasCompletedOnboarding(context)) redirect("/onboarding");
  return context;
}

export async function requireOnboardingContext(): Promise<PartialSessionContext> {
  const context = await getSessionContext();
  if (!context) redirect("/sign-in");
  if (hasCompletedOnboarding(context)) redirect("/dashboard");
  return context;
}

export async function requireRole(allowed: UserRole[]): Promise<SessionContext> {
  const context = await requireSessionContext();
  if (!allowed.includes(context.profile.role)) redirect("/dashboard");
  return context;
}
