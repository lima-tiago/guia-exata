"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { AlertBanner } from "@/components/molecules/AlertBanner";
import type { DentalGuide, TissXmlResult } from "@/domain/entities/DentalGuide";
import { trackEvent } from "@/infrastructure/analytics/trackEvent";

interface XmlPreviewModalProps {
  open: boolean;
  guide: DentalGuide;
  result: TissXmlResult | null;
  onClose: () => void;
}

export function XmlPreviewModal({
  open,
  guide,
  result,
  onClose,
}: XmlPreviewModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  async function handleCopy() {
    if (!result) return;
    await navigator.clipboard.writeText(result.xml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    trackEvent("xml_copied", { guide_id: guide.id });
  }

  async function handleDownload() {
    if (!result) return;
    setDownloading(true);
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
      a.download = result.filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      trackEvent("xml_downloaded", { source: "modal", guide_id: guide.id });
    } finally {
      setDownloading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="ge-dialog"
      onClose={onClose}
      onClick={(e) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const r = dialog.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        ) {
          dialog.close();
        }
      }}
      aria-labelledby="xml-modal-title"
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1rem 1.25rem",
          borderBlockEnd: "1px solid var(--color-border-subtle)",
          background: "var(--color-bg-subtle)",
        }}
      >
        <h1
          id="xml-modal-title"
          className="font-display"
          style={{ margin: 0, fontSize: "1.1rem", fontWeight: 600 }}
        >
          XML TISS Validado (ANS)
        </h1>
        <Button variant="ghost" size="sm" onClick={() => dialogRef.current?.close()}>
          Fechar
        </Button>
      </div>

      {result ? (
        <div style={{ padding: "1.25rem", overflow: "auto", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          <div className="ge-form-grid-2">
            <div className="ge-card" style={{ padding: "0.65rem 0.85rem" }}>
              <span style={{ display: "block", fontSize: "0.7rem", color: "var(--color-text-tertiary)" }}>
                Arquivo / Encoding
              </span>
              <strong className="mono" style={{ fontSize: "0.8rem" }}>
                {result.filename} • ISO-8859-1
              </strong>
            </div>
            <div className="ge-card" style={{ padding: "0.65rem 0.85rem" }}>
              <span style={{ display: "block", fontSize: "0.7rem", color: "var(--color-text-tertiary)" }}>
                Hash MD5 (Epílogo ANS)
              </span>
              <strong className="mono" style={{ fontSize: "0.8rem", wordBreak: "break-all" }}>
                {result.hash}
              </strong>
            </div>
          </div>

          {result.warnings.length > 0 ? (
            <AlertBanner tone="warning" title="Atenção antes de enviar ao Saúde CAIXA">
              <ul style={{ margin: "0.2rem 0 0", paddingInlineStart: "1.1rem" }}>
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </AlertBanner>
          ) : null}

          <pre
            className="mono"
            style={{
              margin: 0,
              padding: "1rem",
              background: "var(--color-bg-code)",
              color: "#e2e8f0",
              borderRadius: "var(--radius-md)",
              fontSize: "0.78rem",
              overflow: "auto",
              maxBlockSize: "44dvh",
            }}
          >
            {result.xml}
          </pre>
        </div>
      ) : null}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.9rem 1.25rem",
          borderBlockStart: "1px solid var(--color-border-subtle)",
          background: "var(--color-bg-subtle)",
        }}
      >
        {copied ? (
          <span style={{ fontSize: "0.8rem", color: "var(--color-text-success)", fontWeight: 600 }}>
            Copiado!
          </span>
        ) : null}
        <Button variant="secondary" onClick={handleCopy}>
          Copiar XML
        </Button>
        <Button variant="accent" disabled={downloading} onClick={handleDownload}>
          {downloading ? "Gerando..." : "Baixar .xml (ISO-8859-1)"}
        </Button>
      </div>
    </dialog>
  );
}
