"use client";

import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** Disclosure for rarely used options, so a tool shows at most a handful of controls up front. */
export function Advanced({
  children,
  label,
  defaultOpen = false,
  className,
}: {
  children: ReactNode;
  label?: string;
  defaultOpen?: boolean;
  className?: string;
}) {
  const t = useT();
  return (
    <details open={defaultOpen} className={cn("group rounded-2xl border border-line bg-raised", className)}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-2xl px-3 text-sm font-medium text-ink-muted select-none hover:text-ink [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 transition-transform group-open:rotate-90 motion-reduce:transition-none" aria-hidden="true" />
        {label ?? t("kit.advanced")}
      </summary>
      <div className="flex flex-wrap items-center gap-3 border-t border-line p-3">{children}</div>
    </details>
  );
}
