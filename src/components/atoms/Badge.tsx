export type BadgeTone = "neutral" | "brand" | "success" | "warning" | "error";

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
}

export function Badge({ tone = "neutral", children }: BadgeProps) {
  return (
    <span className={`ge-badge ge-badge-${tone}`}>
      <span className="ge-badge-dot" aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}
