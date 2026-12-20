"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/atoms/Button";
import { AlertBanner } from "@/components/molecules/AlertBanner";
import { ChipGroup } from "@/components/molecules/ChipGroup";
import { TextField } from "@/components/molecules/TextField";
import {
  CURRENT_WORKFLOW_LABELS,
  LEAD_ROLE_LABELS,
  MONTHLY_VOLUME_LABELS,
  type CurrentWorkflow,
  type LeadPriority,
  type LeadRole,
  type MonthlyVolume,
} from "@/domain/entities/Lead";
import { trackEvent } from "@/infrastructure/analytics/trackEvent";

const ROLE_OPTIONS = (Object.entries(LEAD_ROLE_LABELS) as [LeadRole, string][]).map(
  ([value, label]) => ({ value, label })
);
const VOLUME_OPTIONS = (
  Object.entries(MONTHLY_VOLUME_LABELS) as [MonthlyVolume, string][]
).map(([value, label]) => ({ value, label }));
const WORKFLOW_OPTIONS = (
  Object.entries(CURRENT_WORKFLOW_LABELS) as [CurrentWorkflow, string][]
).map(([value, label]) => ({ value, label }));

export function LeadQualificationForm() {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [role, setRole] = useState<LeadRole>("dono_clinica");
  const [monthlyVolume, setMonthlyVolume] = useState<MonthlyVolume>("80_a_250");
  const [insurers, setInsurers] = useState("Saúde CAIXA");
  const [currentWorkflow, setCurrentWorkflow] = useState<CurrentWorkflow>("manual_portal");
  const [biggestPain, setBiggestPain] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<{
    priority: LeadPriority;
    score: number;
    name: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          whatsapp,
          role,
          monthlyVolume,
          insurers,
          currentWorkflow,
          biggestPain,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        lead?: { priority: LeadPriority; score: number; name: string };
      };
      if (!res.ok || !json.lead) {
        setError(json.error || "Não foi possível enviar sua solicitação.");
        return;
      }

      trackEvent("lead_submitted", {
        role,
        monthly_volume: monthlyVolume,
        current_workflow: currentWorkflow,
        priority: json.lead.priority,
        score: json.lead.score,
      });

      setSubmitted({
        priority: json.lead.priority,
        score: json.lead.score,
        name: json.lead.name,
      });
    } catch {
      setError("Erro de conexão. Tente novamente em instantes.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ inlineSize: "100%", maxInlineSize: "680px", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
      <form
        onSubmit={handleSubmit}
        className="ge-card ge-card-elevated"
        style={{
          padding: "clamp(1.25rem, 3vw, 2rem)",
          display: "flex",
          flexDirection: "column",
          gap: "1.1rem",
        }}
      >
        <div>
          <h1
            className="font-display"
            style={{ margin: 0, fontSize: "1.6rem", fontWeight: 600, letterSpacing: "-0.02em" }}
          >
            Solicitar acesso antecipado
          </h1>
          <p style={{ margin: "0.3rem 0 0", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            Responda 6 campos rápidos para filtrarmos prioridade de contato e liberarmos o Acesso Antecipado ideal para sua clínica.
          </p>
        </div>

        {submitted ? (
          <AlertBanner tone="success" title="Solicitação recebida com sucesso!">
            Obrigado, <strong>{submitted.name}</strong>. Registramos seu perfil para o Acesso Antecipado do Guia Exata (prioridade{" "}
            <strong>{submitted.priority}</strong>). Entraremos em contato pelo WhatsApp assim que a próxima vaga abrir.
          </AlertBanner>
        ) : (
          <>
            {error ? (
              <AlertBanner tone="error" title="Revise o formulário">
                {error}
              </AlertBanner>
            ) : null}

            <div className="ge-form-grid-2">
              <TextField
                id="lead-name"
                label="Nome completo"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder="Seu nome completo"
                helper="Responsável pela clínica ou faturamento"
              />
              <TextField
                id="lead-whatsapp"
                label="WhatsApp com DDD"
                required
                type="tel"
                inputMode="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                autoComplete="tel"
                placeholder="(11) 99999-0000"
                helper="Usaremos apenas para liberar o acesso"
                mono
              />
            </div>

            <ChipGroup
              label="Seu perfil na clínica"
              options={ROLE_OPTIONS}
              value={role}
              onChange={setRole}
              required
            />

            <ChipGroup
              label="Volume mensal de guias de convênio"
              options={VOLUME_OPTIONS}
              value={monthlyVolume}
              onChange={setMonthlyVolume}
              required
            />

            <TextField
              id="lead-insurers"
              label="Principais convênios atendidos"
              required
              value={insurers}
              onChange={(e) => setInsurers(e.target.value)}
              placeholder="Saúde CAIXA, Bradesco Dental, Amil Dental"
              helper="Priorizamos integrações de acordo com a demanda real"
            />

            <ChipGroup
              label="Como fatura convênios hoje?"
              options={WORKFLOW_OPTIONS}
              value={currentWorkflow}
              onChange={setCurrentWorkflow}
              required
            />

            <div className="ge-field">
              <label htmlFor="lead-pain" className="ge-field-label">
                Maior dor no faturamento hoje (opcional)
              </label>
              <textarea
                id="lead-pain"
                className="ge-textarea"
                maxLength={400}
                value={biggestPain}
                onChange={(e) => setBiggestPain(e.target.value)}
                placeholder="Ex.: perco horas digitando guias no fim do mês e sofro glosas por código TUSS."
              />
            </div>

            <div
              style={{
                borderBlockStart: "1px solid var(--color-border-subtle)",
                paddingBlockStart: "1rem",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
              }}
            >
              <span style={{ fontSize: "0.75rem", color: "var(--color-text-tertiary)", maxWidth: "260px" }}>
                Seus dados são usados apenas para triagem do Acesso Antecipado. Zero spam · LGPD compliant.
              </span>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Enviando..." : "Solicitar Acesso Prioritário"}
              </Button>
            </div>
          </>
        )}
      </form>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "0.5rem",
          fontSize: "0.875rem",
          color: "var(--color-text-secondary)",
        }}
      >
        <span>Já tem Acesso Antecipado liberado?</span>
        <Link href="/login" style={{ color: "var(--color-text-brand)", fontWeight: 600 }}>
          Fazer login →
        </Link>
      </div>
    </div>
  );
}
