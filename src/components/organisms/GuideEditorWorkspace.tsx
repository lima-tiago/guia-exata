"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { AlertBanner } from "@/components/molecules/AlertBanner";
import { TextField } from "@/components/molecules/TextField";
import { DocumentViewer } from "@/components/organisms/DocumentViewer";
import { XmlPreviewModal } from "@/components/organisms/XmlPreviewModal";
import {
  createEmptyProcedure,
  DM_TABELA,
  EXAMPLE_SAUDE_CAIXA_GUIDE,
  TUSS_DESC_MAP,
  TUSS_ODONTO,
  UF_IBGE,
  type DentalGuide,
  type ProcedureItem,
  type TissVersion,
  type TissXmlResult,
  type ValidationIssue,
} from "@/domain/entities/DentalGuide";
import type { OcrExtractedPayload } from "@/domain/services/IOcrProvider";
import { parseDecimal } from "@/domain/services/TissXmlService";
import { trackEvent } from "@/infrastructure/analytics/trackEvent";

interface GuideEditorWorkspaceProps {
  initialGuide: DentalGuide;
}

const formatBRL = (val: number) =>
  val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function GuideEditorWorkspace({ initialGuide }: GuideEditorWorkspaceProps) {
  const [guide, setGuide] = useState<DentalGuide>(initialGuide);
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState("");
  const [xmlResult, setXmlResult] = useState<TissXmlResult | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const totals = useMemo(() => {
    const included = guide.procedimentos.filter((p) => p.incluir);
    let totalUS = 0;
    let totalValor = 0;
    let totalFranquia = 0;
    let hasZero = false;
    for (const p of included) {
      const us = parseDecimal(p.qtdUS);
      const v = parseDecimal(p.valorProc);
      const f = parseDecimal(p.valorFranquia);
      if (Number.isFinite(us)) totalUS += us;
      if (Number.isFinite(v)) {
        totalValor += v;
        if (v <= 0) hasZero = true;
      }
      if (Number.isFinite(f)) totalFranquia += f;
    }
    return { includedCount: included.length, totalUS, totalValor, totalFranquia, hasZero };
  }, [guide.procedimentos]);

  function updateField<K extends keyof DentalGuide>(key: K, value: DentalGuide[K]) {
    setGuide((prev) => ({ ...prev, [key]: value }));
  }

  function updateProcedure(id: string, patch: Partial<ProcedureItem>) {
    setGuide((prev) => ({
      ...prev,
      procedimentos: prev.procedimentos.map((p) => {
        if (p.id !== id) return p;
        const next = { ...p, ...patch };
        if (
          patch.codigoProcedimento !== undefined &&
          TUSS_DESC_MAP.has(patch.codigoProcedimento.trim()) &&
          !next.descricaoProcedimento.trim()
        ) {
          next.descricaoProcedimento =
            TUSS_DESC_MAP.get(patch.codigoProcedimento.trim()) ?? "";
        }
        return next;
      }),
    }));
  }

  function handleAddProcedure() {
    setGuide((prev) => ({
      ...prev,
      procedimentos: [
        ...prev.procedimentos,
        createEmptyProcedure(`proc-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`),
      ],
    }));
  }

  function handleRemoveProcedure(id: string) {
    setGuide((prev) => ({
      ...prev,
      procedimentos: prev.procedimentos.filter((p) => p.id !== id),
    }));
  }

  function applyExtracted(payload: OcrExtractedPayload) {
    setGuide((prev) => ({
      ...prev,
      ...payload,
      id: prev.id,
      userId: prev.userId,
      guiaAutoSugerida: !payload.numeroGuiaPrestador,
      procedimentos:
        Array.isArray(payload.procedimentos) && payload.procedimentos.length > 0
          ? payload.procedimentos.map((p, idx) => ({
              ...p,
              id: p.id || `ocr-${idx}-${Date.now()}`,
            }))
          : prev.procedimentos,
      alertas: Array.isArray(payload.alertas) ? payload.alertas : [],
    }));
    setIssues([]);
  }

  function handleLoadExample() {
    applyExtracted(EXAMPLE_SAUDE_CAIXA_GUIDE);
    setToast("Ficha de exemplo Saúde CAIXA carregada.");
    setTimeout(() => setToast(""), 2500);
  }

  async function handleSaveDraft() {
    setSaving(true);
    setToast("");
    try {
      const res = await fetch("/api/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...guide, status: "revisar_ocr" }),
      });
      const json = (await res.json()) as { guide?: DentalGuide; error?: string };
      if (!res.ok || !json.guide) {
        setToast(json.error || "Erro ao salvar rascunho.");
        return;
      }
      setGuide(json.guide);
      setToast("Rascunho salvo com sucesso.");
      trackEvent("guide_draft_saved", { guide_id: json.guide.id });
    } finally {
      setSaving(false);
    }
  }

  async function handleGenerateXml(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIssues([]);
    setGenerating(true);
    try {
      const res = await fetch("/api/guides/xml", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guide, download: false }),
      });
      const json = (await res.json()) as {
        issues?: ValidationIssue[];
        result?: TissXmlResult;
        guide?: DentalGuide;
        error?: string;
      };
      if (res.status === 422 && json.issues) {
        setIssues(json.issues);
        trackEvent("xml_validation_failed", { issue_count: json.issues.length });
        return;
      }
      if (!res.ok || !json.result) {
        setToast(json.error || "Erro ao gerar XML.");
        return;
      }
      setXmlResult(json.result);
      if (json.guide) setGuide(json.guide);
      setModalOpen(true);
      trackEvent("xml_generated", {
        tiss_version: guide.padraoTiss,
        included_count: json.result.includedCount,
      });
    } finally {
      setGenerating(false);
    }
  }

  return (
    <>
      <datalist id="tuss-odonto-list">
        {TUSS_ODONTO.map((item) => (
          <option key={item.code} value={item.code}>
            {item.code} — {item.desc}
          </option>
        ))}
      </datalist>

      {/* Top Workspace Header */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          marginBlockEnd: "1.25rem",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem" }}>
          <Link href="/dashboard" className="ge-btn ge-btn-ghost ge-btn-sm">
            ← Painel
          </Link>
          <div>
            <h1 className="font-display" style={{ margin: 0, fontSize: "1.35rem", fontWeight: 600 }}>
              Importar Guia · #{guide.numeroGuiaPrestador || "Nova"}
            </h1>
            <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--color-text-tertiary)" }}>
              Saúde CAIXA (ANS {guide.registroANS}) · Revise antes de exportar o XML
            </p>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
          <Badge tone="brand">TISS {guide.padraoTiss}</Badge>
          {totals.hasZero && totals.includedCount > 0 ? (
            <Badge tone="warning">Verificar valores R$ 0,00</Badge>
          ) : null}
          <Badge tone="neutral">LGPD Ativa</Badge>
          <Button variant="secondary" size="sm" disabled={saving} onClick={handleSaveDraft}>
            {saving ? "Salvando..." : "Salvar rascunho"}
          </Button>
        </div>
      </div>

      {toast ? (
        <div style={{ marginBlockEnd: "1rem" }}>
          <AlertBanner tone="info" title="Status">
            {toast}
          </AlertBanner>
        </div>
      ) : null}

      <form onSubmit={handleGenerateXml} className="ge-workspace-grid" noValidate>
        {/* Left: Photo & OCR */}
        <DocumentViewer
          alerts={guide.alertas}
          onExtracted={(data) => applyExtracted(data)}
          onLoadExample={handleLoadExample}
        />

        {/* Right: Editable TISS Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", minWidth: 0 }}>
          {issues.length > 0 ? (
            <AlertBanner tone="error" title="Corrija os campos antes de gerar o XML">
              <ul style={{ margin: "0.25rem 0 0", paddingInlineStart: "1.1rem" }}>
                {issues.map((issue, idx) => (
                  <li key={idx}>{issue.message}</li>
                ))}
              </ul>
            </AlertBanner>
          ) : null}

          {/* 1. Lote & Cabeçalho */}
          <fieldset
            className="ge-card"
            style={{ margin: 0, padding: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <legend
              className="font-display"
              style={{
                padding: "0 0.4rem",
                fontWeight: 600,
                fontSize: "0.95rem",
                color: "var(--color-text-brand)",
              }}
            >
              1. Lote TISS &amp; Cabeçalho (Campos 1–7)
            </legend>
            <div className="ge-form-grid-2">
              <div className="ge-field">
                <label htmlFor="padraoTiss" className="ge-field-label">
                  Versão Padrão TISS
                </label>
                <select
                  id="padraoTiss"
                  className="ge-select"
                  value={guide.padraoTiss}
                  onChange={(e) => updateField("padraoTiss", e.target.value as TissVersion)}
                >
                  <option value="4.02.00">4.02.00 (Vigente)</option>
                  <option value="4.01.00">4.01.00</option>
                  <option value="4.03.00">4.03.00</option>
                </select>
              </div>
              <TextField
                id="numeroLote"
                label="Número do Lote"
                required
                mono
                maxLength={12}
                value={guide.numeroLote}
                onChange={(e) => updateField("numeroLote", e.target.value)}
              />
              <TextField
                id="registroANS"
                label="01 · Registro ANS"
                required
                mono
                maxLength={6}
                inputMode="numeric"
                value={guide.registroANS}
                onChange={(e) => updateField("registroANS", e.target.value)}
                helper="Saúde CAIXA: 312924"
              />
              <TextField
                id="numeroGuiaPrestador"
                label="02 · Nº Guia no Prestador"
                required
                mono
                maxLength={20}
                review={guide.guiaAutoSugerida}
                badge={guide.guiaAutoSugerida ? <Badge tone="warning">Auto-sugerido</Badge> : null}
                value={guide.numeroGuiaPrestador}
                onChange={(e) => {
                  updateField("numeroGuiaPrestador", e.target.value);
                  updateField("guiaAutoSugerida", false);
                }}
                helper={
                  guide.guiaAutoSugerida
                    ? "Campo em branco na ficha física — confirme o sequencial"
                    : "Controle interno do consultório"
                }
                helperTone={guide.guiaAutoSugerida ? "review" : "default"}
              />
            </div>
          </fieldset>

          {/* 2. Beneficiário */}
          <fieldset
            className="ge-card"
            style={{ margin: 0, padding: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <legend
              className="font-display"
              style={{
                padding: "0 0.4rem",
                fontWeight: 600,
                fontSize: "0.95rem",
                color: "var(--color-text-brand)",
              }}
            >
              2. Dados do Beneficiário (Campos 8–15 · LGPD)
            </legend>
            <div className="ge-form-grid-2">
              <TextField
                id="numeroCarteira"
                label="08 · Número da Carteira"
                required
                mono
                inputMode="numeric"
                maxLength={20}
                value={guide.numeroCarteira}
                onChange={(e) => updateField("numeroCarteira", e.target.value)}
              />
              <TextField
                id="planoBeneficiario"
                label="09 · Plano"
                required
                maxLength={40}
                value={guide.planoBeneficiario}
                onChange={(e) => updateField("planoBeneficiario", e.target.value)}
              />
              <TextField
                id="nomeBeneficiario"
                label="13 · Nome do Beneficiário"
                value={guide.nomeBeneficiario}
                onChange={(e) => updateField("nomeBeneficiario", e.target.value)}
                helper="Conferência visual — omitido no XML TISS 4.x por LGPD"
              />
              <TextField
                id="nomeTitular"
                label="15 · Nome do Titular"
                value={guide.nomeTitular}
                onChange={(e) => updateField("nomeTitular", e.target.value)}
                helper="Conferência visual — omitido no XML TISS 4.x por LGPD"
              />
            </div>
          </fieldset>

          {/* 3. Contratado & Profissional */}
          <fieldset
            className="ge-card"
            style={{ margin: 0, padding: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <legend
              className="font-display"
              style={{
                padding: "0 0.4rem",
                fontWeight: 600,
                fontSize: "0.95rem",
                color: "var(--color-text-brand)",
              }}
            >
              3. Contratado &amp; Profissional (Campos 20–28)
            </legend>
            <div className="ge-form-grid-2">
              <TextField
                id="codigoProfExec"
                label="20 · Código na Operadora / CNPJ / CPF"
                required
                mono
                inputMode="numeric"
                maxLength={14}
                value={guide.codigoProfExec}
                onChange={(e) => updateField("codigoProfExec", e.target.value)}
              />
              <TextField
                id="cnesExec"
                label="24 · Código CNES"
                required
                mono
                inputMode="numeric"
                maxLength={7}
                value={guide.cnesExec}
                onChange={(e) => updateField("cnesExec", e.target.value)}
              />
              <TextField
                id="croExec"
                label="22 · CRO-PJ"
                required
                mono
                value={guide.croExec}
                onChange={(e) => updateField("croExec", e.target.value)}
              />
              <div className="ge-field">
                <label htmlFor="ufExec" className="ge-field-label">
                  23 · UF (IBGE) *
                </label>
                <select
                  id="ufExec"
                  className="ge-select"
                  value={guide.ufExec}
                  onChange={(e) => updateField("ufExec", e.target.value)}
                  required
                >
                  {UF_IBGE.map((uf) => (
                    <option key={uf.code} value={uf.code}>
                      {uf.code ? `${uf.sigla} (${uf.code}) — ${uf.nome}` : uf.nome}
                    </option>
                  ))}
                </select>
              </div>
              <TextField
                id="nomeProfExec2"
                label="25 · Nome Profissional Executante"
                value={guide.nomeProfExec2}
                onChange={(e) => updateField("nomeProfExec2", e.target.value)}
              />
              <TextField
                id="cbosExec2"
                label="28 · Código CBO-S"
                required
                mono
                inputMode="numeric"
                maxLength={6}
                value={guide.cbosExec2}
                onChange={(e) => updateField("cbosExec2", e.target.value)}
                helper="6 dígitos (ex.: 223208)"
              />
            </div>
          </fieldset>

          {/* 4. Procedimentos Executados */}
          <fieldset
            className="ge-card ge-card-elevated"
            style={{ margin: 0, padding: 0, overflow: "hidden" }}
          >
            <div
              style={{
                padding: "1rem 1.25rem",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <span className="font-display" style={{ fontWeight: 600, fontSize: "0.95rem", color: "var(--color-text-brand)" }}>
                  4. Procedimentos (Tabela 22 TUSS)
                </span>
                <Badge tone="brand">{totals.includedCount} incluídos</Badge>
              </div>
              <Button variant="secondary" size="sm" onClick={handleAddProcedure}>
                + Adicionar
              </Button>
            </div>

            <div className="ge-table-wrap" tabIndex={0} role="region" aria-label="Procedimentos executados">
              <table className="ge-table ge-table-proc ge-table-responsive">
                <thead>
                  <tr>
                    <th>Inc.</th>
                    <th>Tab.</th>
                    <th>Cód. TUSS</th>
                    <th>Descrição</th>
                    <th>Dente</th>
                    <th>Face</th>
                    <th>Valor R$</th>
                    <th>Data Realiz.</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {guide.procedimentos.map((proc) => (
                    <tr
                      key={proc.id}
                      style={{
                        background: proc.incluir ? "var(--color-bg-surface)" : "var(--color-bg-subtle)",
                        opacity: proc.incluir ? 1 : 0.72,
                      }}
                    >
                      <td data-label="Incluir">
                        <input
                          type="checkbox"
                          checked={proc.incluir}
                          onChange={(e) => updateProcedure(proc.id, { incluir: e.target.checked })}
                          aria-label={`Incluir ${proc.descricaoProcedimento || proc.codigoProcedimento}`}
                          style={{ inlineSize: "1.1rem", blockSize: "1.1rem", accentColor: "var(--color-bg-brand)" }}
                        />
                      </td>
                      <td data-label="Tab.">
                        <select
                          className="ge-select mono"
                          value={proc.codigoTabela}
                          onChange={(e) => updateProcedure(proc.id, { codigoTabela: e.target.value })}
                        >
                          {DM_TABELA.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td data-label="TUSS">
                        <Input
                          mono
                          list="tuss-odonto-list"
                          maxLength={10}
                          value={proc.codigoProcedimento}
                          onChange={(e) =>
                            updateProcedure(proc.id, { codigoProcedimento: e.target.value })
                          }
                          style={{ minInlineSize: "6.5rem" }}
                        />
                      </td>
                      <td data-label="Descrição">
                        <Input
                          maxLength={150}
                          value={proc.descricaoProcedimento}
                          onChange={(e) =>
                            updateProcedure(proc.id, { descricaoProcedimento: e.target.value })
                          }
                          style={{ minInlineSize: "10rem" }}
                        />
                      </td>
                      <td data-label="Dente">
                        <Input
                          mono
                          maxLength={4}
                          value={proc.denteRegiao}
                          onChange={(e) =>
                            updateProcedure(proc.id, {
                              denteRegiao: e.target.value.toUpperCase(),
                            })
                          }
                          style={{ minInlineSize: "3.5rem" }}
                        />
                      </td>
                      <td data-label="Face">
                        <Input
                          mono
                          maxLength={5}
                          value={proc.denteFace}
                          onChange={(e) =>
                            updateProcedure(proc.id, {
                              denteFace: e.target.value.toUpperCase(),
                            })
                          }
                          style={{ minInlineSize: "3.2rem" }}
                        />
                      </td>
                      <td data-label="Valor R$">
                        <Input
                          mono
                          inputMode="decimal"
                          value={proc.valorProc}
                          onChange={(e) => updateProcedure(proc.id, { valorProc: e.target.value })}
                          style={{ minInlineSize: "5.2rem" }}
                        />
                      </td>
                      <td data-label="Data">
                        <Input
                          type="date"
                          value={proc.dataRealizacao}
                          onChange={(e) =>
                            updateProcedure(proc.id, { dataRealizacao: e.target.value })
                          }
                        />
                      </td>
                      <td data-label="Ação">
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleRemoveProcedure(proc.id)}
                          aria-label="Remover procedimento"
                        >
                          ✕
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </fieldset>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="ge-bottom-bar">
          <div className="ge-bottom-bar-inner">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem 1.25rem", fontSize: "0.875rem" }}>
              <span style={{ color: "var(--color-text-secondary)" }}>
                <strong>{totals.includedCount}</strong> procedimentos no XML
              </span>
              <span className="mono" style={{ fontWeight: 600 }}>
                Total: {formatBRL(totals.totalValor)}
              </span>
              {totals.includedCount === 0 ? (
                <Badge tone="warning">Inclua ao menos 1 proc.</Badge>
              ) : totals.hasZero ? (
                <Badge tone="warning">Valores zerados</Badge>
              ) : (
                <Badge tone="success">Pronto para XML</Badge>
              )}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              <Button type="submit" disabled={generating}>
                {generating ? "Validando..." : "Validar e Gerar XML TISS"}
              </Button>
            </div>
          </div>
        </div>
      </form>

      <XmlPreviewModal
        open={modalOpen}
        guide={guide}
        result={xmlResult}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
