import { Box, CheckCircle2, Clock, Compass, ShieldAlert, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type VerificationBadgeType =
  | "verified"
  | "kyc"
  | "tour-3d"
  | "tour-360"
  | "pending"
  | "flagged";

export interface VerificationBadgeProps {
  type: VerificationBadgeType;
  label?: string;
  className?: string;
}

const BADGE_CONFIG: Record<
  VerificationBadgeType,
  {
    defaultLabel: string;
    variant: "success" | "gold" | "default" | "secondary" | "outline" | "error";
    icon: typeof ShieldCheck;
  }
> = {
  verified: {
    defaultLabel: "Verified Property",
    variant: "success",
    icon: ShieldCheck,
  },
  kyc: {
    defaultLabel: "KYC Verified Seller",
    variant: "gold",
    icon: CheckCircle2,
  },
  "tour-3d": {
    defaultLabel: "3D Model",
    variant: "default",
    icon: Box,
  },
  "tour-360": {
    defaultLabel: "360° Tour",
    variant: "secondary",
    icon: Compass,
  },
  pending: {
    defaultLabel: "Pending Review",
    variant: "outline",
    icon: Clock,
  },
  flagged: {
    defaultLabel: "Verification Issue",
    variant: "error",
    icon: ShieldAlert,
  },
};

export function VerificationBadge({
  type,
  label,
  className,
}: VerificationBadgeProps) {
  const config = BADGE_CONFIG[type];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className={cn("whitespace-nowrap", className)}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label ?? config.defaultLabel}</span>
    </Badge>
  );
}
