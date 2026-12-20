import type { Metadata } from "next";
import { LeadQualificationForm } from "@/components/organisms/LeadQualificationForm";
import { PublicNavbar } from "@/components/organisms/PublicNavbar";
import { SplitEditorialTemplate } from "@/components/templates/SplitEditorialTemplate";

export const metadata: Metadata = {
  title: {
    absolute: "Guia Exata — Do papel ao XML TISS em segundos",
  },
  description:
    "Converta fotos de guias odontológicas em lotes XML válidos no padrão ANS TISS 4.x com revisão assistida e hash MD5. Solicite seu Acesso Antecipado.",
  alternates: { canonical: "/" },
};

const PILLARS = [
  {
    title: "Foto da guia física → campos editáveis",
    desc: "Leitura inteligente por IA com destaque visual para você apenas conferir.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="3" stroke="#5EEAD4" strokeWidth="1.8" />
        <path d="M8 12h8M8 8h5M8 16h6" stroke="#5EEAD4" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Validação ANS TISS 4.x + Hash MD5",
    desc: "Estrutura cto_guiaOdontologia conferida em ISO-8859-1 antes do envio.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" stroke="#5EEAD4" strokeWidth="1.8" />
        <path d="M9 12l2 2 4-4" stroke="#5EEAD4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Sem trocar seu sistema atual",
    desc: "Roda em paralelo ao prontuário ou papel, com proteção LGPD nativa.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="#5EEAD4" strokeWidth="1.8" />
        <path d="M9 12l2 2 4-4" stroke="#5EEAD4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function HomePage() {
  return (
    <SplitEditorialTemplate
      topBar={<PublicNavbar />}
      leftContent={
        <>
          <div className="ge-editorial-inner">
            <span
              className="mono"
              style={{
                alignSelf: "flex-start",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                padding: "0.35rem 0.75rem",
                borderRadius: "9999px",
                background: "rgba(13, 148, 136, 0.2)",
                border: "1px solid rgba(20, 184, 166, 0.45)",
                fontSize: "0.7rem",
                letterSpacing: "0.1em",
                color: "#5eead4",
              }}
            >
              <span
                style={{ inlineSize: "6px", blockSize: "6px", borderRadius: "50%", background: "#2dd4bf" }}
                aria-hidden="true"
              />
              ACESSO ANTECIPADO · V0.8.1
            </span>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h1
                className="font-display"
                style={{
                  margin: 0,
                  fontSize: "clamp(2rem, 4vw, 2.85rem)",
                  fontWeight: 700,
                  lineHeight: 1.14,
                  letterSpacing: "-0.025em",
                  color: "#ffffff",
                }}
              >
                Do papel ao XML TISS em segundos.
              </h1>
              <p style={{ margin: 0, fontSize: "0.95rem", lineHeight: 1.6, color: "#cbd5e1", maxWidth: "46ch" }}>
                O Guia Exata está em fase final de desenvolvimento com clínicas odontológicas parceiras.
                Responda o formulário ao lado para avaliarmos o encaixe da sua operação no Acesso Antecipado.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem", marginTop: "0.5rem" }}>
              {PILLARS.map((pillar) => (
                <div key={pillar.title} style={{ display: "flex", gap: "0.9rem", alignItems: "flex-start" }}>
                  <span
                    style={{
                      inlineSize: "38px",
                      blockSize: "38px",
                      borderRadius: "10px",
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(94,234,212,0.28)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                    aria-hidden="true"
                  >
                    {pillar.icon}
                  </span>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
                    <strong className="font-display" style={{ fontSize: "0.95rem", color: "#f8fafc" }}>
                      {pillar.title}
                    </strong>
                    <span style={{ fontSize: "0.82rem", color: "#94a3b8", lineHeight: 1.45 }}>
                      {pillar.desc}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="mono"
            style={{
              position: "relative",
              zIndex: 1,
              borderBlockStart: "1px solid rgba(255,255,255,0.1)",
              paddingBlockStart: "1rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.75rem 1.25rem",
              fontSize: "0.68rem",
              letterSpacing: "0.06em",
              color: "#94a3b8",
            }}
          >
            <span>SAÚDE CAIXA · ANS 312924</span>
            <span>ISO-8859-1</span>
            <span>ZERO LOCK-IN</span>
          </div>
        </>
      }
    >
      <LeadQualificationForm />
    </SplitEditorialTemplate>
  );
}
