"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { AlertBanner } from "@/components/molecules/AlertBanner";
import { TextField } from "@/components/molecules/TextField";
import { trackEvent } from "@/infrastructure/analytics/trackEvent";

export function LoginCard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Não foi possível entrar.");
        trackEvent("login_failed");
        return;
      }
      trackEvent("login_succeeded");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Erro de conexão ao autenticar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="ge-card ge-card-elevated"
      style={{
        inlineSize: "100%",
        maxInlineSize: "460px",
        padding: "clamp(1.5rem, 3vw, 2.25rem)",
        display: "flex",
        flexDirection: "column",
        gap: "1.25rem",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <div>
          <Badge tone="brand">ACESSO ANTECIPADO</Badge>
        </div>
        <h1
          className="font-display"
          style={{
            margin: 0,
            fontSize: "1.75rem",
            fontWeight: 600,
            letterSpacing: "-0.02em",
          }}
        >
          Entrar na sua conta
        </h1>
        <p
          style={{
            margin: 0,
            fontSize: "0.875rem",
            color: "var(--color-text-secondary)",
          }}
        >
          Acesse com o e-mail liberado para importar e validar suas guias
          odontológicas.
        </p>
      </div>

      {error ? (
        <AlertBanner tone="error" title="Falha no login">
          {error}
        </AlertBanner>
      ) : null}

      <TextField
        id="login-email"
        label="E-mail profissional"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="voce@suaclinica.com.br"
        mono
      />

      <TextField
        id="login-password"
        label="Senha"
        type="password"
        required
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••••••"
        helper="Ambiente local demo: dentista@clinicaexemplo.com.br / GuiaExata2026!"
      />

      <label
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          fontSize: "0.8125rem",
          color: "var(--color-text-secondary)",
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          style={{
            inlineSize: "1rem",
            blockSize: "1rem",
            accentColor: "var(--color-bg-brand)",
          }}
        />
        <span>Manter conectado neste consultório</span>
      </label>

      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Entrando..." : "Entrar no Guia Exata"}
      </Button>

      <div
        style={{
          borderBlockStart: "1px solid var(--color-border-subtle)",
          paddingBlockStart: "1rem",
        }}
      >
        <AlertBanner tone="info" title="Exclusivo do Acesso Antecipado">
          Ainda não possui conta? Solicite avaliação na página inicial para
          entrar na próxima turma.
        </AlertBanner>
      </div>
    </form>
  );
}
