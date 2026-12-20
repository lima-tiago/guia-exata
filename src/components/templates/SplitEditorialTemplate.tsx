import { BrandMark } from "@/components/atoms/BrandMark";

interface SplitEditorialTemplateProps {
  topBar?: React.ReactNode;
  leftContent: React.ReactNode;
  children: React.ReactNode;
}

export function SplitEditorialTemplate({
  topBar,
  leftContent,
  children,
}: SplitEditorialTemplateProps) {
  return (
    <>
      {topBar}
      <main
        className={`ge-split-template${topBar ? "" : " ge-split-template-full"}`}
      >
        <section className="ge-editorial-panel">
          <div className="ge-editorial-glow-blue" aria-hidden="true" />
          <div className="ge-editorial-glow-teal" aria-hidden="true" />
          {leftContent}
        </section>
        <section className="ge-split-right">{children}</section>
      </main>
    </>
  );
}

export function EditorialBrandLockup() {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "0.9rem" }}>
      <BrandMark size={48} />
      <span
        className="font-display"
        style={{
          fontSize: "clamp(2rem, 3vw, 2.75rem)",
          fontWeight: 700,
          letterSpacing: "-0.03em",
          color: "#ffffff",
        }}
      >
        Guia Exata
      </span>
    </div>
  );
}
