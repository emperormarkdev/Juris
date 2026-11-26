"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import type * as React from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

export function PasswordInput({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type">) {
  const [visible, setVisible] = useState(false);
  const id = useId();

  return (
    <div className="relative">
      <Input
        {...props}
        id={props.id ?? id}
        type={visible ? "text" : "password"}
        className={cn("pr-11", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        className="text-muted-foreground hover:bg-secondary/70 hover:text-foreground absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-sm transition-colors"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
      >
        {visible ? (
          <EyeOff aria-hidden="true" className="size-4" />
        ) : (
          <Eye aria-hidden="true" className="size-4" />
        )}
      </button>
    </div>
  );
}
