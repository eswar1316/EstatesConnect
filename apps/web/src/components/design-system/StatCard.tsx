import type * as React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "neutral";
  helperText?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function StatCard({
  label,
  value,
  delta,
  trend = "neutral",
  helperText,
  icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            {label}
          </p>
          <p className="font-display text-2xl font-extrabold tracking-tight text-[#172033]">
            {value}
          </p>
        </div>
        {icon ? (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy">
            {icon}
          </div>
        ) : null}
      </div>

      {delta || helperText ? (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {delta ? (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold",
                trend === "up"
                  ? "bg-green-50 text-[#16A34A]"
                  : trend === "down"
                    ? "bg-red-50 text-[#DC2626]"
                    : "bg-slate-100 text-[#64748B]",
              )}
            >
              {trend === "up" ? (
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              ) : trend === "down" ? (
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              ) : null}
              {delta}
            </span>
          ) : null}
          {helperText ? (
            <span className="truncate text-[#64748B]">{helperText}</span>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
