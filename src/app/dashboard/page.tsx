import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthController } from "@/controllers/AuthController";
import { GuideController } from "@/controllers/GuideController";
import { KpiCard } from "@/components/molecules/KpiCard";
import { GuidesTable } from "@/components/organisms/GuidesTable";
import { AppShellTemplate } from "@/components/templates/AppShellTemplate";
import { getCurrentSession } from "@/infrastructure/auth/SessionService";
import { getRepositories } from "@/infrastructure/database/DatabaseFactory";

export const metadata: Metadata = {
  title: "Painel",
  description:
    "Acompanhe suas guias odontológicas revisadas, pendentes e lotes XML ANS TISS 4.x validados.",
  robots: { index: false, follow: false },
};

const formatBRL = (val: number) =>
  val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default async function DashboardPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const repos = await getRepositories();
  const auth = new AuthController(repos.users);
  const user = await auth.getMe(session.userId);
  if (!user) redirect("/login");

  const guideController = new GuideController(repos.guides);
  const summary = await guideController.getDashboardSummary(user.id);

  return (
    <AppShellTemplate user={user}>
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div>
            <h1
              className="font-display"
              style={{
                margin: 0,
                fontSize: "1.75rem",
                fontWeight: 600,
                letterSpacing: "-0.02em",
              }}
            >
              Painel de Faturamento
            </h1>
            <p
              style={{
                margin: "0.25rem 0 0",
                fontSize: "0.875rem",
                color: "var(--color-text-secondary)",
              }}
            >
              Saúde CAIXA (ANS 312924) · Padrão TISS 4.02.00
            </p>
          </div>
          <Link href="/importar" className="ge-btn ge-btn-primary">
            + Nova Guia (Foto)
          </Link>
        </header>

        <section className="ge-kpi-grid" aria-label="Resumo do faturamento">
          <KpiCard
            eyebrow="GUIAS NO MÊS"
            value={String(summary.totalMonth)}
            badgeLabel="Lote ativo"
            badgeTone="brand"
            note={`Lote atual #${summary.currentLote}`}
          />
          <KpiCard
            eyebrow="XMLS VALIDADOS"
            value={String(summary.validatedCount)}
            badgeLabel={
              summary.reviewCount > 0
                ? `${summary.reviewCount} revisar OCR`
                : "Tudo revisado"
            }
            badgeTone={summary.reviewCount > 0 ? "warning" : "success"}
            note="Prontos para envio no portal"
          />
          <KpiCard
            eyebrow="VALOR EM LOTES"
            value={formatBRL(summary.totalValue)}
            badgeLabel="ANS 4.02.00 OK"
            badgeTone="success"
            note="Soma das guias cadastradas"
          />
        </section>

        <GuidesTable guides={summary.guides} />
      </div>
    </AppShellTemplate>
  );
}
