"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { AlertBanner } from "@/components/molecules/AlertBanner";
import type { OcrExtractedPayload } from "@/domain/services/IOcrProvider";
import { trackEvent } from "@/infrastructure/analytics/trackEvent";

interface DocumentViewerProps {
  alerts: string[];
  onExtracted: (payload: OcrExtractedPayload, provider: string) => void;
  onLoadExample: () => void;
}

async function compressImageToBase64(dataUrl: string, maxDim = 2048): Promise<string> {
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    img.src = dataUrl;
  });
  let { naturalWidth: w, naturalHeight: h } = img;
  if (w > maxDim || h > maxDim) {
    const ratio = Math.min(maxDim / w, maxDim / h);
    w = Math.round(w * ratio);
    h = Math.round(h * ratio);
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx?.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.88).split(",")[1];
}

export function DocumentViewer({
  alerts,
  onExtracted,
  onLoadExample,
}: DocumentViewerProps) {
  const [imageUrl, setImageUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(String(reader.result ?? ""));
      setFileName(file.name);
      setZoom(1);
      setRotation(0);
      setErrorMsg("");
      setStatusMsg(`Foto carregada: ${file.name}`);
      trackEvent("guide_photo_uploaded");
    };
    reader.readAsDataURL(file);
  }

  async function handleRunOcr() {
    if (!imageUrl) {
      setErrorMsg("Envie primeiro a foto da guia odontológica.");
      return;
    }
    setErrorMsg("");
    setLoading(true);
    setStatusMsg("Lendo campos da guia com IA...");
    try {
      const imageBase64 = await compressImageToBase64(imageUrl);
      const res = await fetch("/api/guides/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mimeType: "image/jpeg" }),
      });
      const json = (await res.json()) as {
        error?: string;
        provider?: string;
        data?: OcrExtractedPayload;
      };
      if (!res.ok || !json.data) {
        setErrorMsg(json.error || "Falha ao ler a imagem.");
        return;
      }
      onExtracted(json.data, json.provider || "unknown");
      setStatusMsg(
        json.provider === "demo"
          ? "Dados carregados em modo demonstração (defina GEMINI_API_KEY para OCR real)."
          : "Leitura concluída! Revise os campos antes de gerar o XML."
      );
      trackEvent("ocr_completed", { provider: json.provider || "unknown" });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Erro na leitura OCR.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="ge-sticky-viewer" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <section className="ge-card" style={{ padding: "0.9rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
            <label className="ge-btn ge-btn-secondary ge-btn-sm" style={{ cursor: "pointer" }}>
              {imageUrl ? "Trocar foto" : "Enviar foto"}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="visually-hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>
            {imageUrl ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}>
                  −
                </Button>
                <span className="mono" style={{ fontSize: "0.75rem", alignSelf: "center" }}>
                  {Math.round(zoom * 100)}%
                </span>
                <Button variant="ghost" size="sm" onClick={() => setZoom((z) => Math.min(3, z + 0.25))}>
                  +
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setRotation((r) => (r + 90) % 360)}>
                  Girar 90°
                </Button>
              </>
            ) : null}
          </div>
          <Button variant="accent" size="sm" disabled={loading} onClick={handleRunOcr}>
            {loading ? "Lendo..." : "Ler ficha com IA"}
          </Button>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files[0]);
          }}
          style={{
            background: "var(--ge-slate-900)",
            borderRadius: "var(--radius-md)",
            minBlockSize: "340px",
            maxBlockSize: "58vh",
            overflow: "auto",
            display: "grid",
            placeItems: "center",
            padding: "1rem",
          }}
        >
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={`Foto da guia ${fileName}`}
              style={{
                maxInlineSize: "none",
                inlineSize: `${Math.round(100 * zoom)}%`,
                transform: `rotate(${rotation}deg)`,
                transition: "transform 150ms ease",
                borderRadius: "4px",
              }}
            />
          ) : (
            <div style={{ textAlign: "center", color: "#cbd5e1", display: "flex", flexDirection: "column", gap: "0.75rem", alignItems: "center", padding: "1.5rem" }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="3" stroke="#5EEAD4" strokeWidth="1.6" />
                <path d="M8 12h8M8 8h5M8 16h6" stroke="#5EEAD4" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                Arraste a foto da guia Saúde CAIXA aqui ou clique em <strong>Enviar foto</strong>.
              </p>
              <Button variant="secondary" size="sm" onClick={onLoadExample}>
                Carregar ficha de exemplo
              </Button>
            </div>
          )}
        </div>

        {statusMsg ? (
          <p role="status" style={{ margin: 0, fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>
            {statusMsg}
          </p>
        ) : null}
      </section>

      {errorMsg ? (
        <AlertBanner tone="error" title="Erro na leitura OCR">
          {errorMsg}
        </AlertBanner>
      ) : null}

      {alerts.length > 0 ? (
        <AlertBanner tone="warning" title="Pontos para revisão da dentista">
          <ul style={{ margin: "0.25rem 0 0", paddingInlineStart: "1.1rem" }}>
            {alerts.map((alert, idx) => (
              <li key={idx}>{alert}</li>
            ))}
          </ul>
        </AlertBanner>
      ) : null}
    </div>
  );
}
