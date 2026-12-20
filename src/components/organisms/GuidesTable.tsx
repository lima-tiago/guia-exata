"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import type { DentalGuide } from "@/domain/entities/DentalGuide";
import { trackEvent } from "@/infrastructure/analytics/trackEvent";

type FilterMode = "all" | "revisar_ocr" | "xml_validado";

interface GuidesTableProps {
  guides: DentalGuide[];
}

const formatBRL = (val: number) =>
  val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function GuidesTable({ guides }: GuidesTableProps) {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const reviewCount = guides.filter((g) => g.status === "revisar_ocr").length;
  const validatedCount = guides.filter((g) => g.status === "xml_validado").length;
  const filtered =
    filter === "all" ? guides : guides.filter((g) => g.status === filter);

  async function handleQuickDownload(guide: DentalGuide) {
    setDownloadingId(guide.id);
    try {
      const res = await fetch("/api/guides/xml", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guide, download: true }),
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tiss_odonto_${guide.numeroLote}_${guide.padraoTiss.replace(/\./g, "")}.xml`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      trackEvent("xml_downloaded", { source: "dashboard", guide_id: guide.id });
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <section className="ge-card ge-card-elevated" style={{ overflow: "hidden" }}>
      <div
        style={{
          padding: "1.25rem 1.5rem",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem 1rem",
        }}
      >
        <div>
          <h2 className="font-display" style={{ margin: 0, fontSize: "1.15rem", fontWeight: 600 }}>
            Últimas Guias Importadas
          </h2>
          <p style={{ margin: "0.2rem 0 0", fontSize: "0.8rem", color: "var(--color-text-tertiary)" }}>
            Nomes exibidos apenas para conferência visual (omitidos no XML por LGPD).
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          <button
            type="button"
            className={`ge-chip${filter === "all" ? " ge-chip-active" : ""}`}
            style={{ borderRadius: "9999px" }}
            onClick={() => setFilter("all")}
          >
            Todas ({guides.length})
          </button>
          <button
            type="button"
            className={`ge-chip${filter === "revisar_ocr" ? " ge-chip-active" : ""}`}
            style={{ borderRadius: "9999px" }}
            onClick={() => setFilter("revisar_ocr")}
          >
            Revisar OCR ({reviewCount})
          </button>
          <button
            type="button"
            className={`ge-chip${filter === "xml_validado" ? " ge-chip-active" : ""}`}
            style={{ borderRadius: "9999px" }}
            onClick={() => setFilter("xml_validado")}
          >
            XML Validado ({validatedCount})
          </button>
        </div>
      </div>

      <div className="ge-table-wrap" tabIndex={0} role="region" aria-label="Últimas guias importadas">
        <table className="ge-table ge-table-responsive">
          <thead>
            <tr>
              <th>Nº Guia</th>
              <th>Paciente (Conferência)</th>
              <th>Convênio</th>
              <th>Proc.</th>
              <th>Valor Total</th>
              <th>Status</th>
              <th style={{ textAlign: "end" }}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", color: "var(--color-text-tertiary)", padding: "2rem" }}>
                  Nenhuma guia encontrada para este filtro.
                </td>
              </tr>
            ) : (
              filtered.map((guide) => {
                const included = guide.procedimentos.filter((p) => p.incluir).length;
                const isZero = guide.totalValor <= 0;
                return (
                  <tr key={guide.id}>
                    <td data-label="Nº Guia" className="mono" style={{ color: "var(--color-text-brand)", fontWeight: 500 }}>
                      #{guide.numeroGuiaPrestador}
                    </td>
                    <td data-label="Paciente">
                      {guide.nomeBeneficiario || "—"}
                    </td>
                    <td data-label="Convênio" style={{ color: "var(--color-text-secondary)" }}>
                      {guide.planoBeneficiario}
                    </td>
                    <td data-label="Proc." className="mono" style={{ color: "var(--color-text-secondary)" }}>
                      {included}
                    </td>
                    <td
                      data-label="Valor Total"
                      className="mono"
                      style={{ color: isZero ? "var(--color-text-warning)" : "var(--color-text-primary)" }}
                    >
                      {formatBRL(guide.totalValor)}
                    </td>
                    <td data-label="Status">
                      {guide.status === "xml_validado" ? (
                        <Badge tone="success">XML Validado</Badge>
                      ) : isZero ? (
                        <Badge tone="warning">Valor zerado</Badge>
                      ) : (
                        <Badge tone="warning">Revisar OCR</Badge>
                      )}
                    </td>
                    <td data-label="Ação" style={{ textAlign: "end" }}>
                      {guide.status === "xml_validado" ? (
                        <div style={{ display: "inline-flex", gap: "0.4rem" }}>
                          <Link href={`/importar?id=${guide.id}`} className="ge-btn ge-btn-ghost ge-btn-sm">
                            Abrir
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={downloadingId === guide.id}
                            onClick={() => handleQuickDownload(guide)}
                          >
                            {downloadingId === guide.id ? "..." : "Baixar XML"}
                          </Button>
                        </div>
                      ) : (
                        <Link href={`/importar?id=${guide.id}`} className="ge-btn ge-btn-secondary ge-btn-sm">
                          Revisar
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
