import { formatCurrency } from "@/lib/utils";

export type DayPoint = { label: string; value: number };

/** 14 günlük bağış tutarı çubuk grafiği (saf SVG). */
export function DailyBars({ points }: { points: DayPoint[] }) {
  const max = Math.max(1, ...points.map((p) => p.value));
  const w = 560;
  const h = 150;
  const slot = w / points.length;
  return (
    <svg aria-label="Son 14 gün bağış tutarı" className="w-full" role="img" viewBox={`0 0 ${w} ${h + 22}`}>
      {points.map((p, i) => {
        const bar = Math.max(p.value > 0 ? 3 : 0, (p.value / max) * h);
        return (
          <g key={p.label + i}>
            <title>{`${p.label}: ${formatCurrency(p.value)}`}</title>
            <rect fill="var(--admin-primary-strong)" height={bar} opacity={p.value ? 1 : 0.15} rx={3} width={slot - 8} x={i * slot + 4} y={h - bar} />
            <text className="fill-[var(--admin-muted)]" fontSize="9" textAnchor="middle" x={i * slot + slot / 2} y={h + 14}>{p.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export type Slice = { label: string; value: number; color: string };

export function Donut({ slices, center }: { slices: Slice[]; center: string }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const r = 48;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-5">
      <svg aria-hidden="true" className="size-32 shrink-0 -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" fill="none" r={r} stroke="#e5e7eb" strokeWidth="16" />
        {total ? slices.filter((s) => s.value > 0).map((s) => {
          const len = (s.value / total) * c;
          const el = <circle cx="60" cy="60" fill="none" key={s.label} r={r} stroke={s.color} strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} strokeWidth="16" />;
          offset += len;
          return el;
        }) : null}
        <text className="rotate-90 fill-[var(--admin-text)] text-[20px] font-semibold" dominantBaseline="middle" textAnchor="middle" transform="rotate(90 60 60)" x="60" y="60">{center}</text>
      </svg>
      <ul className="space-y-1.5 text-sm">
        {slices.map((s) => (
          <li className="flex items-center gap-2" key={s.label}><span className="size-3 rounded-full" style={{ background: s.color }} />{s.label}: <strong>{s.value}</strong></li>
        ))}
      </ul>
    </div>
  );
}
