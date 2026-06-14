import { cn } from "@/lib/utils";

type HeroVisualProps = {
  className?: string;
};

export function HeroVisual({ className }: HeroVisualProps) {
  return (
    <div
      className={cn(
        "relative hidden aspect-[4/3] w-full max-w-md overflow-hidden rounded-xl border border-border bg-card lg:block",
        className,
      )}
      aria-hidden
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_20%,rgba(6,182,212,0.15),transparent_60%)]" />
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full p-6"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="40" y="48" width="120" height="80" rx="8" stroke="currentColor" strokeOpacity="0.2" />
        <rect x="48" y="64" width="48" height="4" rx="2" fill="#06b6d4" fillOpacity="0.8" />
        <rect x="48" y="76" width="72" height="4" rx="2" fill="#34d399" fillOpacity="0.6" />
        <rect x="48" y="88" width="56" height="4" rx="2" fill="#94a3b8" fillOpacity="0.4" />
        <rect x="48" y="100" width="64" height="4" rx="2" fill="#f472b6" fillOpacity="0.5" />

        <path
          d="M160 88 L220 88"
          stroke="#06b6d4"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          strokeOpacity="0.6"
        />
        <polygon points="220,84 228,88 220,92" fill="#06b6d4" fillOpacity="0.6" />

        <rect x="240" y="48" width="120" height="80" rx="8" stroke="#06b6d4" strokeOpacity="0.35" />
        <rect x="252" y="64" width="40" height="4" rx="2" fill="#06b6d4" />
        <rect x="252" y="76" width="88" height="4" rx="2" fill="#34d399" fillOpacity="0.7" />
        <rect x="252" y="88" width="64" height="4" rx="2" fill="#34d399" fillOpacity="0.5" />
        <rect x="252" y="100" width="72" height="4" rx="2" fill="#94a3b8" fillOpacity="0.4" />

        <rect x="80" y="168" width="240" height="56" rx="8" stroke="currentColor" strokeOpacity="0.15" />
        <circle cx="108" cy="196" r="10" fill="#06b6d4" fillOpacity="0.2" stroke="#06b6d4" strokeOpacity="0.5" />
        <rect x="128" y="190" width="100" height="4" rx="2" fill="currentColor" fillOpacity="0.25" />
        <rect x="128" y="202" width="72" height="4" rx="2" fill="currentColor" fillOpacity="0.15" />

        <circle cx="320" cy="196" r="6" fill="#34d399" fillOpacity="0.7" />
        <text x="40" y="260" fill="#64748b" fontSize="11" fontFamily="ui-monospace, monospace">
          paste → detect → transform
        </text>
      </svg>
    </div>
  );
}
