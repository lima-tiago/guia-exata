import { Badge, type BadgeTone } from "@/components/atoms/Badge";

interface KpiCardProps {
  eyebrow: string;
  value: string;
  badgeLabel: string;
  badgeTone: BadgeTone;
  note: string;
}

export function KpiCard({ eyebrow, value, badgeLabel, badgeTone, note }: KpiCardProps) {
  return (
    <article
      className="ge-card"
      style={{
        padding: "1.35rem 1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.7rem",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
        }}
      >
        <span
          style={{
            fontSize: "0.7rem",
            fontWeight: 600,
            letterSpacing: "0.05em",
            color: "var(--color-text-tertiary)",
          }}
        >
          {eyebrow}
        </span>
        <Badge tone={badgeTone}>{badgeLabel}</Badge>
      </div>
      <strong
        className="mono"
        style={{ fontSize: "clamp(1.5rem, 2vw, 1.9rem)", fontWeight: 600 }}
      >
        {value}
      </strong>
      <span style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>
        {note}
      </span>
    </article>
  );
}
