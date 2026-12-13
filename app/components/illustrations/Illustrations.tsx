type Props = { className?: string; title?: string };

function Frame({ className, title, children }: Props & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 240 180" className={className} role="img" aria-label={title ?? "Illustration"}>
      <rect width="240" height="180" rx="28" fill="var(--pale)" />
      {children}
    </svg>
  );
}

export function HeroArt({ className }: Props) {
  return (
    <Frame className={className} title="Storefronts and map pins">
      <ellipse cx="120" cy="148" rx="78" ry="10" fill="var(--color-neutral-200)" />
      <rect x="38" y="72" width="62" height="62" rx="14" fill="#ffffff" stroke="var(--color-primary-950)" strokeWidth="2" />
      <rect x="48" y="86" width="18" height="16" rx="4" fill="var(--color-primary-500)" />
      <rect x="72" y="86" width="18" height="16" rx="4" fill="var(--color-primary-100)" stroke="var(--color-primary-200)" />
      <rect x="52" y="112" width="34" height="22" rx="6" fill="var(--color-secondary-400)" />
      <rect x="112" y="58" width="78" height="76" rx="16" fill="#FFFFFF" stroke="var(--color-primary-950)" strokeWidth="2" />
      <rect x="124" y="74" width="22" height="18" rx="5" fill="var(--color-primary-500)" />
      <rect x="152" y="74" width="22" height="18" rx="5" fill="var(--color-primary-100)" />
      <rect x="132" y="104" width="40" height="30" rx="8" fill="var(--color-primary-950)" />
      <circle cx="78" cy="48" r="14" fill="var(--color-secondary-400)" />
      <circle cx="78" cy="48" r="5" fill="#ffffff" />
      <path d="M78 62v16" stroke="var(--color-secondary-400)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="168" cy="40" r="14" fill="var(--color-primary-500)" />
      <circle cx="168" cy="40" r="5" fill="#ffffff" />
      <path d="M168 54v14" stroke="var(--color-primary-500)" strokeWidth="4" strokeLinecap="round" />
    </Frame>
  );
}

export function ScrapeArt({ className }: Props) {
  return (
    <Frame className={className} title="Map pin and magnifier">
      <circle cx="104" cy="86" r="36" fill="#FFFFFF" stroke="var(--color-primary-950)" strokeWidth="3" />
      <circle cx="104" cy="78" r="12" fill="var(--color-secondary-400)" />
      <path d="M104 90c10 0 16 8 16 16" stroke="var(--color-secondary-400)" strokeWidth="0" />
      <path d="M128 112l28 28" stroke="var(--color-primary-500)" strokeWidth="8" strokeLinecap="round" />
      <circle cx="70" cy="128" r="10" fill="var(--color-primary-500)" />
    </Frame>
  );
}

export function AuditArt({ className }: Props) {
  return (
    <Frame className={className} title="Speed gauge">
      <path d="M52 118a68 68 0 0 1 136 0" fill="none" stroke="var(--color-primary-200)" strokeWidth="14" strokeLinecap="round" />
      <path d="M52 118a68 68 0 0 1 96-58" fill="none" stroke="var(--color-primary-500)" strokeWidth="14" strokeLinecap="round" />
      <circle cx="120" cy="118" r="10" fill="var(--color-primary-950)" />
      <path d="M120 118l28-34" stroke="var(--color-secondary-400)" strokeWidth="5" strokeLinecap="round" />
    </Frame>
  );
}

export function RankArt({ className }: Props) {
  return (
    <Frame className={className} title="Podium and score ring">
      <rect x="48" y="96" width="40" height="42" rx="8" fill="var(--color-primary-100)" stroke="var(--color-primary-950)" strokeWidth="2" />
      <rect x="100" y="72" width="40" height="66" rx="8" fill="var(--color-primary-500)" />
      <rect x="152" y="108" width="40" height="30" rx="8" fill="var(--color-secondary-400)" />
      <circle cx="120" cy="48" r="16" fill="none" stroke="var(--color-primary-950)" strokeWidth="4" />
      <circle cx="120" cy="48" r="7" fill="#ffffff" />
    </Frame>
  );
}

export function BuildArt({ className }: Props) {
  return (
    <Frame className={className} title="Website blocks assembling">
      <rect x="46" y="46" width="148" height="92" rx="14" fill="#FFFFFF" stroke="var(--color-primary-950)" strokeWidth="2" />
      <rect x="58" y="58" width="124" height="16" rx="6" fill="var(--color-primary-500)" />
      <rect x="58" y="84" width="52" height="40" rx="8" fill="var(--color-primary-100)" />
      <rect x="120" y="84" width="62" height="18" rx="6" fill="var(--color-neutral-100)" />
      <rect x="120" y="108" width="62" height="16" rx="6" fill="var(--color-secondary-400)" />
    </Frame>
  );
}

export function OutreachArt({ className }: Props) {
  return (
    <Frame className={className} title="Chat bubble and envelope">
      <rect x="36" y="48" width="96" height="64" rx="18" fill="var(--color-primary-500)" />
      <path d="M58 112l-8 18 24-14" fill="var(--color-primary-500)" />
      <rect x="112" y="78" width="90" height="58" rx="12" fill="#FFFFFF" stroke="var(--color-primary-950)" strokeWidth="2" />
      <path d="M112 86l45 28 45-28" fill="none" stroke="var(--color-secondary-400)" strokeWidth="3" />
    </Frame>
  );
}

export function ShieldArt({ className }: Props) {
  return (
    <Frame className={className} title="Shield">
      <path d="M120 36l52 18v36c0 32-22 50-52 60-30-10-52-28-52-60V54z" fill="#FFFFFF" stroke="var(--color-primary-950)" strokeWidth="3" />
      <path d="M98 92l16 16 30-34" fill="none" stroke="var(--color-primary-500)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  );
}

export function HomeArt({ className }: Props) {
  return (
    <Frame className={className} title="Home hub">
      <rect x="58" y="52" width="124" height="84" rx="16" fill="#FFFFFF" stroke="var(--color-primary-950)" strokeWidth="2" />
      <rect x="72" y="68" width="40" height="24" rx="8" fill="var(--color-primary-500)" />
      <rect x="120" y="68" width="46" height="10" rx="5" fill="var(--color-primary-100)" />
      <rect x="120" y="84" width="36" height="8" rx="4" fill="var(--color-neutral-100)" />
      <rect x="72" y="104" width="94" height="16" rx="8" fill="var(--color-secondary-400)" />
    </Frame>
  );
}
