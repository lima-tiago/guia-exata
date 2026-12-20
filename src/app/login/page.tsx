import type { Metadata } from "next";
import Link from "next/link";
import { LoginCard } from "@/components/organisms/LoginCard";
import {
  EditorialBrandLockup,
  SplitEditorialTemplate,
} from "@/components/templates/SplitEditorialTemplate";

export const metadata: Metadata = {
  title: "Entrar",
  description:
    "Acesse sua conta do Guia Exata para importar fotos de guias odontológicas e gerar lotes XML ANS TISS 4.x.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <SplitEditorialTemplate
      leftContent={
        <>
          <div style={{ position: "relative", zIndex: 1 }}>
            <Link href="/" style={{ fontSize: "0.85rem", fontWeight: 500, color: "#cbd5e1" }}>
              ← Voltar para a página inicial
            </Link>
          </div>

          <div className="ge-editorial-inner">
            <EditorialBrandLockup />
            <p
              className="font-display"
              style={{
                margin: 0,
                fontSize: "clamp(1.3rem, 2.2vw, 1.65rem)",
                lineHeight: 1.4,
                color: "#e2e8f0",
                letterSpacing: "-0.015em",
                maxWidth: "30ch",
              }}
            >
              Faturamento odontológico validado, sem ruído e sem redigitação.
            </p>
            <p style={{ margin: 0, fontSize: "0.95rem", color: "#94a3b8", maxWidth: "42ch", lineHeight: 1.6 }}>
              Envie fotos de guias físicas, revise os campos destacados e baixe o lote XML pronto para o portal da operadora.
            </p>
          </div>

          <div
            style={{
              position: "relative",
              zIndex: 1,
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: "0.75rem",
            }}
          >
            {[
              ["PADRÃO ANS", "TISS 4.02.00"],
              ["INTEGRIDADE", "MD5 Canônico"],
              ["PRIVACIDADE", "LGPD 4.x"],
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  padding: "0.85rem 0.9rem",
                  borderRadius: "10px",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.12)",
                }}
              >
                <span className="mono" style={{ display: "block", fontSize: "0.62rem", color: "#64748b", letterSpacing: "0.08em" }}>
                  {k}
                </span>
                <strong className="font-display" style={{ fontSize: "0.85rem", color: "#f8fafc" }}>
                  {v}
                </strong>
              </div>
            ))}
          </div>
        </>
      }
    >
      <LoginCard />
    </SplitEditorialTemplate>
  );
}
