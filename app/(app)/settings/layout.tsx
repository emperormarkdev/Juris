import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SettingsNav } from "@/components/settings/settings-nav";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl leading-tight font-semibold tracking-[-0.025em] sm:text-[1.625rem]">
        Settings
      </h1>
      <SettingsNav />
      {children}
    </div>
  );
}
