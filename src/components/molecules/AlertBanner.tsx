export type AlertTone = "info" | "warning" | "error" | "success";

interface AlertBannerProps {
  tone: AlertTone;
  title: string;
  children: React.ReactNode;
}

export function AlertBanner({ tone, title, children }: AlertBannerProps) {
  return (
    <div className={`ge-alert ge-alert-${tone}`} role={tone === "error" ? "alert" : "status"}>
      <div className="ge-alert-bar" aria-hidden="true" />
      <div className="ge-alert-body">
        <p className="ge-alert-title">{title}</p>
        <div className="ge-alert-msg">{children}</div>
      </div>
    </div>
  );
}
