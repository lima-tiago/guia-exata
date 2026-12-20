import Link from "next/link";
import { Badge } from "@/components/atoms/Badge";
import { BrandMark } from "@/components/atoms/BrandMark";

export function PublicNavbar() {
  return (
    <header className="ge-public-nav">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.8rem",
          flexWrap: "wrap",
        }}
      >
        <BrandMark size={32} />
        <span
          className="font-display"
          style={{ fontWeight: 700, fontSize: "1.05rem" }}
        >
          Guia Exata
        </span>
        <Badge tone="brand">EM DESENVOLVIMENTO</Badge>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <span
          className="mono"
          style={{ fontSize: "0.75rem", color: "var(--color-text-tertiary)" }}
        >
          Padrão ANS TISS 4.02.00
        </span>
        <Link href="/login" className="ge-btn ge-btn-secondary">
          Entrar
        </Link>
      </div>
    </header>
  );
}
