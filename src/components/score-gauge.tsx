function scoreTone(score: number, invert: boolean): { fg: string } {
  const effective = invert ? 100 - score : score;
  if (effective >= 66) return { fg: "var(--color-status-green-fg)" };
  if (effective >= 40) return { fg: "var(--color-status-amber-fg)" };
  return { fg: "var(--color-status-red-fg)" };
}

export function ScoreGauge({
  score,
  label,
  size = "lg",
  invert = false,
}: {
  score: number;
  label: string;
  size?: "lg" | "sm";
  /** Se true, un punteggio alto è negativo (usato per riskScore): la scala colore si inverte. */
  invert?: boolean;
}) {
  const tone = scoreTone(score, invert);
  const isLarge = size === "lg";
  const accessibleLabel = `${label}: ${score} su 100${invert ? " (100 = rischio massimo)" : ""}`;

  const ring = (
    <div
      className={isLarge ? "relative h-24 w-24 shrink-0" : "relative h-16 w-16 shrink-0"}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-gray-200)" strokeWidth="10" />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={tone.fg}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * 263.9} 263.9`}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={
            isLarge
              ? "font-display text-2xl font-semibold text-[var(--color-navy-950)]"
              : "font-display text-base font-semibold text-[var(--color-navy-950)]"
          }
        >
          {score}
        </span>
      </div>
    </div>
  );

  if (isLarge) {
    return (
      <div role="img" aria-label={accessibleLabel} className="flex items-center gap-6">
        {ring}
        <div>
          <p className="text-sm text-[var(--color-gray-500)]">{label}</p>
          <p className="text-xs text-[var(--color-gray-500)] mt-0.5">su 100 punti</p>
        </div>
      </div>
    );
  }

  return (
    <div role="img" aria-label={accessibleLabel} className="flex flex-col items-center text-center gap-2">
      {ring}
      {label && <p className="text-xs text-[var(--color-gray-500)] leading-tight">{label}</p>}
    </div>
  );
}
