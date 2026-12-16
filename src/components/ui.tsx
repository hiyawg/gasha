// Shared building blocks for the enterprise-app look: icon tiles, page headers,
// cards, badges, alerts and the stage path.

const ICONS = {
  shield: <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />,
  car: (
    <>
      <path d="M3 13l2-5h14l2 5v4H3z" />
      <circle cx="7.5" cy="17" r="1.5" />
      <circle cx="16.5" cy="17" r="1.5" />
    </>
  ),
  heart: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />,
  building: <path d="M4 21V5l8-3v19M12 9h8v12M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2M2 21h20" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-4.5-4.5" />
    </>
  ),
  list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  chart: <path d="M5 20V11M11 20V5M17 20v-7M3 20h18" />,
  inbox: <path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <path d="M12 3.5l9.5 16.5h-19zM12 10v4.5M12 17.5h.01" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5h.01" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9M12 3c-2.5 2.5-3.5 5.5-3.5 9s1 6.5 3.5 9" />
    </>
  ),
  send: <path d="M4 12l16-8-6 16-3-6.5zM11 13.5L20 4" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2" />
    </>
  ),
  grid: (
    <>
      {[5, 12, 19].flatMap((y) => [5, 12, 19].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="currentColor" stroke="none" />))}
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17.5h.01" />
    </>
  ),
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const tileColors = {
  brand: "bg-brand",
  teal: "bg-teal-tile",
  orange: "bg-orange-tile",
  violet: "bg-violet",
  rose: "bg-rose-tile",
  navy: "bg-navy",
  green: "bg-success",
} as const;
export type TileColor = keyof typeof tileColors;

export function IconTile({ name, color = "brand", size = "md" }: { name: IconName; color?: TileColor; size?: "sm" | "md" | "lg" }) {
  const box = { sm: "h-7 w-7", md: "h-10 w-10", lg: "h-12 w-12" }[size];
  const icon = { sm: "h-4 w-4", md: "h-5 w-5", lg: "h-6 w-6" }[size];
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded text-white ${box} ${tileColors[color]}`}>
      <Icon name={name} className={icon} />
    </span>
  );
}

export function PageHeader({
  icon,
  color,
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  icon: IconName;
  color?: TileColor;
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="rounded border border-line bg-[#f7f9fb] shadow-[0_2px_2px_rgba(0,0,0,0.08)]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3">
        <IconTile name={icon} color={color} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] leading-tight text-ink-soft">{eyebrow}</p>
          <h1 className="text-lg leading-tight font-bold">{title}</h1>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {description && <p className="max-w-4xl px-4 pb-3 text-ink-soft">{description}</p>}
      {children && <div className="border-t border-line bg-card px-4 py-3">{children}</div>}
    </header>
  );
}

// Neutral buttons joined into one control, as in record-page action bars.
export function ButtonGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex overflow-hidden rounded border border-line-strong bg-card [&>*]:h-8 [&>*]:rounded-none [&>*]:border-0 [&>*+*]:border-l [&>*+*]:border-line-strong">
      {children}
    </div>
  );
}

// Record details: label above value, a rule under each field, two columns.
export function FieldGrid({ fields }: { fields: { label: string; value: React.ReactNode; wide?: boolean }[] }) {
  return (
    <dl className="grid gap-x-8 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.label} className={`min-w-0 border-b border-line py-2 ${f.wide ? "sm:col-span-2" : ""}`}>
          <dt className="text-[12px] text-ink-soft">{f.label}</dt>
          <dd className="min-h-5 break-words">{f.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

// Grey section bar inside a card, like an expandable section header.
export function SectionBar({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 rounded bg-[#f1f3f6] px-3 py-1.5 text-[13px] font-bold">
      <svg viewBox="0 0 24 24" className="h-3 w-3 text-ink-soft" aria-hidden="true">
        <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </h3>
  );
}

// Compact label/value row under a page header.
export function Highlights({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:flex sm:flex-wrap">
      {items.map((i) => (
        <div key={i.label} className="min-w-0">
          <dt className="text-xs text-ink-soft">{i.label}</dt>
          <dd className="tabular font-semibold">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Card({
  title,
  icon,
  color,
  actions,
  footer,
  children,
  flush = false,
  className = "",
}: {
  title?: React.ReactNode;
  icon?: IconName;
  color?: TileColor;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  flush?: boolean;
  className?: string;
}) {
  return (
    <section className={`min-w-0 rounded border border-line bg-card shadow-sm ${className}`}>
      {title && (
        <div className="flex flex-wrap items-center gap-3 px-4 pt-3 pb-2">
          {icon && <IconTile name={icon} color={color} size="sm" />}
          <h2 className="min-w-0 flex-1 text-[15px] font-bold">{title}</h2>
          {actions}
        </div>
      )}
      <div className={flush ? "" : "px-4 pt-1 pb-4"}>{children}</div>
      {footer && <div className="border-t border-line px-4 py-2.5 text-center text-sm">{footer}</div>}
    </section>
  );
}

const badgeStyles = {
  neutral: "bg-[#eceef1] text-ink",
  brand: "bg-brand-soft text-brand-dark",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  error: "bg-error-soft text-error",
  inverse: "bg-navy text-white",
} as const;
export type BadgeTone = keyof typeof badgeStyles;

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: React.ReactNode }) {
  return <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${badgeStyles[tone]}`}>{children}</span>;
}

const alertStyles = {
  info: ["border-brand bg-brand-soft text-brand-dark", "info"],
  success: ["border-success bg-success-soft text-success", "check"],
  warning: ["border-warning bg-warning-soft text-warning", "alert"],
  error: ["border-error bg-error-soft text-error", "alert"],
} as const;

export function Alert({ tone = "info", title, children }: { tone?: keyof typeof alertStyles; title?: React.ReactNode; children?: React.ReactNode }) {
  const [style, icon] = alertStyles[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex gap-3 rounded border-l-4 px-4 py-3 ${style}`}>
      <Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 text-ink">
        {title && <p className="font-bold">{title}</p>}
        {children}
      </div>
    </div>
  );
}

// Stage path: completed steps carry a check, the current step is highlighted.
export function Path({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex gap-1 overflow-x-auto" aria-label="Progress">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        const notch = i === 0 ? "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)" : "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%)";
        return (
          <li
            key={s}
            aria-current={active ? "step" : undefined}
            style={{ clipPath: notch }}
            className={`flex h-9 min-w-36 flex-1 items-center justify-center gap-1.5 px-5 text-sm font-semibold whitespace-nowrap ${
              active ? "bg-navy text-white" : done ? "bg-success text-white" : "bg-[#e4e7eb] text-ink-soft"
            }`}
          >
            {done && <Icon name="check" className="h-4 w-4" />}
            {s}
          </li>
        );
      })}
    </ol>
  );
}
