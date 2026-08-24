import { CheckCircle2, AlertTriangle, AlertOctagon, type LucideIcon } from "lucide-react";
import type { RiskLevel, Severity } from "@/lib/schema";

type Tone = "green" | "amber" | "red";

const TONE_STYLES: Record<Tone, { bg: string; fg: string; border: string; Icon: LucideIcon }> = {
  green: {
    bg: "var(--color-status-green-bg)",
    fg: "var(--color-status-green-fg)",
    border: "var(--color-status-green-border)",
    Icon: CheckCircle2,
  },
  amber: {
    bg: "var(--color-status-amber-bg)",
    fg: "var(--color-status-amber-fg)",
    border: "var(--color-status-amber-border)",
    Icon: AlertTriangle,
  },
  red: {
    bg: "var(--color-status-red-bg)",
    fg: "var(--color-status-red-fg)",
    border: "var(--color-status-red-border)",
    Icon: AlertOctagon,
  },
};

export function riskLevelToTone(riskLevel: RiskLevel): Tone {
  if (riskLevel === "positivo") return "green";
  if (riskLevel === "da_verificare") return "amber";
  return "red";
}

export function severityToTone(severity: Severity): Tone {
  if (severity === "informativa") return "green";
  if (severity === "attenzione") return "amber";
  return "red";
}

export function StatusBadge({ tone, label }: { tone: Tone; label: string }) {
  const { bg, fg, border, Icon } = TONE_STYLES[tone];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border"
      style={{ backgroundColor: bg, color: fg, borderColor: border }}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
