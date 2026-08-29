import { Link, useLocation } from "react-router-dom";
import { EVENT_CONFIG } from "../../config";

const NAV_LINKS = [
  { to: "/", label: "Mag-upload" },
  { to: "/gallery", label: "Gallery" },
];

export function EventHeader() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-30 border-b border-brown-500/10 bg-cream/85 backdrop-blur-md safe-top">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3 md:px-6">
        <Link to="/" className="group flex min-w-0 items-center gap-2 sm:gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-900 text-gold-500 shadow-card transition-transform group-active:scale-95 sm:h-9 sm:w-9">
            <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5" fill="currentColor" aria-hidden="true">
              <path d="M12 2 L14.5 9 L22 10 L16.5 14.8 L18 22 L12 18.2 L6 22 L7.5 14.8 L2 10 L9.5 9 Z" />
            </svg>
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[9px] font-bold tracking-[0.1em] text-terracotta-700 uppercase sm:text-[11px] sm:tracking-[0.16em]">
              {EVENT_CONFIG.eventName}
            </span>
            {EVENT_CONFIG.orgName && (
              <span className="block truncate text-xs text-green-900/60">{EVENT_CONFIG.orgName}</span>
            )}
          </span>
        </Link>

        <nav className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          {NAV_LINKS.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 sm:py-2 sm:text-sm md:px-4 ${
                  active ? "bg-green-900 text-cream" : "text-green-900/70 hover:bg-green-900/10"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
