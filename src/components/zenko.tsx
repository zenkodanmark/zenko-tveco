import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function BrickMark({ className, light }: { className?: string; light?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={cn(light ? "text-brick-soft" : "text-brick", className)} aria-hidden="true">
      <rect x="4" y="8" width="40" height="7" rx="1.5" fill="currentColor" />
      <rect x="20" y="8" width="8" height="22" rx="1.5" fill="currentColor" />
      <path d="M6 40c6-5 10-5 16 0s10 5 16 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export const tvecoLogoSrc = `${(import.meta.env.BASE_URL || "/").replace(/\/$/, "")}/tveco-logo.png?v=t3`;

export function Wordmark({ light }: { light?: boolean }) {
  return (
    <img
      src={tvecoLogoSrc}
      alt="TVECO"
      width={220}
      height={72}
      data-testid="wordmark"
      className={cn(
        "h-[4.5rem] w-auto max-w-[13.5rem] shrink-0 rounded-xl bg-white object-contain p-1",
        light ? "shadow-sm" : "",
      )}
      draggable={false}
    />
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("rounded-[18px] bg-paper p-4 shadow-card", className)}>{children}</section>;
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{children}</p>;
}

export function Chip({ children, tone = "sand", className }: { children: ReactNode; tone?: "sand" | "navy" | "ok" | "brick" | "off"; className?: string }) {
  const map = {
    sand: "bg-sand text-ink",
    navy: "bg-navy text-sand",
    ok: "bg-moss text-sand",
    brick: "bg-brick text-sand",
    off: "bg-sand-deep text-muted",
  };
  return <span className={cn("inline-flex min-h-7 items-center rounded-full px-2.5 text-xs font-medium", map[tone], className)}>{children}</span>;
}

export function PrimaryButton({
  children,
  className,
  tone = "brick",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "brick" | "navy" | "sand" }) {
  const map = {
    brick: "bg-brick text-sand",
    navy: "bg-navy text-sand",
    sand: "bg-sand text-navy",
  };
  return (
    <button type="button" className={cn("inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-semibold", map[tone], className)} {...props}>
      {children}
    </button>
  );
}

export function GhostButton({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cn("inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-medium text-navy", className)} {...props}>
      {children}
    </button>
  );
}

export function Avatar({ initials, className, px = 40 }: { initials: string; className?: string; px?: number }) {
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-navy font-display font-semibold tracking-wide text-sand", className)}
      style={{ width: px, height: px, fontSize: Math.max(11, Math.round(px * 0.36)) }}
    >
      {initials}
    </span>
  );
}

export function BrickMeter({ n, label }: { n: number; label?: string }) {
  const shown = Math.min(Math.max(n, 0), 16);
  return (
    <div>
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: Math.max(shown, 1) }, (_, i) => (
          <span key={i} className="brick-slot" data-fill={i < n ? "1" : "0"} />
        ))}
      </div>
      {label ? <p className="mt-1 text-xs text-muted">{label}</p> : null}
    </div>
  );
}
