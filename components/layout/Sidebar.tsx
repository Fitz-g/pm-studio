"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

function IconDashboard() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.7" />
      <rect x="9" y="1" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.7" />
      <rect x="1" y="9" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.7" />
      <rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

function IconProjects() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2 4.5C2 3.12 3.12 2 4.5 2H6c.28 0 .53.1.72.28L8 3.5h3.5C12.88 3.5 14 4.62 14 6v5.5c0 1.38-1.12 2.5-2.5 2.5h-7C3.12 14 2 12.88 2 11.5v-7z"
        fill="currentColor"
        opacity="0.7"
      />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { label: "Tableau de bord", href: "/", icon: <IconDashboard /> },
  { label: "Projets", href: "/projects", icon: <IconProjects /> },
];

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string): boolean => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside
      className="w-56 min-h-screen flex flex-col"
      style={{
        backgroundColor: "var(--surface)",
        borderRight: "1px solid var(--border)",
      }}
    >
      {/* Logo */}
      <div
        className="px-5 py-5"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <span className="text-sm font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
          PM Studio
        </span>
        <span
          className="ml-2 text-xs px-1.5 py-0.5 rounded"
          style={{
            backgroundColor: "rgba(99,102,241,0.15)",
            color: "var(--indigo)",
          }}
        >
          beta
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors duration-150"
              style={{
                backgroundColor: active ? "rgba(99,102,241,0.12)" : "transparent",
                color: active ? "var(--indigo)" : "var(--text-muted)",
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.04)";
                  e.currentTarget.style.color = "var(--text-secondary)";
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "var(--text-muted)";
                }
              }}
            >
              <span style={{ color: active ? "var(--indigo)" : "var(--text-muted)" }}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        className="px-5 py-4"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          v0.1.0
        </p>
      </div>
    </aside>
  );
}
