import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SettingsNav } from "@/components/settings/settings-nav";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-accent mb-2 text-[0.6875rem] font-medium tracking-[0.16em] uppercase">
          Workspace
        </p>
        <h1 className="font-serif text-[2rem] leading-tight font-medium tracking-[-0.025em]">
          Settings
        </h1>
      </div>
      <SettingsNav />
      {children}
    </div>
  );
}
