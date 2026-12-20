"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrandMark } from "@/components/atoms/BrandMark";
import { Button } from "@/components/atoms/Button";
import { NavItem } from "@/components/molecules/NavItem";
import type { PublicUser } from "@/domain/entities/User";

interface AppSidebarProps {
  user: PublicUser;
}

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const initials = user.name
    .split(" ")
    .filter((w) => !/^(dr|dra)\.?$/i.test(w))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="ge-sidebar">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <BrandMark size={34} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span className="font-display" style={{ fontWeight: 700, fontSize: "1rem" }}>
              Guia Exata
            </span>
            <span style={{ fontSize: "0.75rem", color: "var(--color-text-tertiary)" }}>
              {user.clinicName}
            </span>
          </div>
        </Link>

        <Link href="/importar" className="ge-btn ge-btn-primary ge-btn-full">
          + Importar Guia
        </Link>

        <nav aria-label="Menu principal" style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <NavItem
            href="/dashboard"
            label="Painel"
            active={pathname === "/dashboard"}
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            }
          />
          <NavItem
            href="/importar"
            label="Importar Guia"
            active={pathname === "/importar"}
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 16V4m0 0l-4 4m4-4l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            }
          />
        </nav>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.65rem",
            padding: "0.6rem",
            borderRadius: "var(--radius-md)",
            background: "var(--color-bg-subtle)",
          }}
        >
          <span
            style={{
              inlineSize: "34px",
              blockSize: "34px",
              borderRadius: "50%",
              background: "var(--color-bg-brand)",
              color: "#fff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.72rem",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {initials || "GE"}
          </span>
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span style={{ fontSize: "0.8125rem", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user.name}
            </span>
            <span className="mono" style={{ fontSize: "0.7rem", color: "var(--color-text-tertiary)" }}>
              CRO {user.cro} · CNES {user.clinicCnes}
            </span>
          </div>
        </div>
        <Button variant="ghost" size="sm" fullWidth onClick={handleLogout}>
          Sair
        </Button>
      </div>
    </aside>
  );
}
