import Link from "next/link";

interface NavItemProps {
  href: string;
  label: string;
  active?: boolean;
  icon: React.ReactNode;
}

export function NavItem({ href, label, active = false, icon }: NavItemProps) {
  return (
    <Link
      href={href}
      className={`ge-nav-item${active ? " ge-nav-item-active" : ""}`}
      aria-current={active ? "page" : undefined}
    >
      <span style={{ display: "inline-flex", flexShrink: 0 }} aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </Link>
  );
}
