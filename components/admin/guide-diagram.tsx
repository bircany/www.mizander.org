type Node = { x: number; y: number; w?: number; n: string; title: string; sub: string; tone: "saha" | "yonetici" | "sistem" | "bagisci" };

const tones = {
  saha: { fill: "#e8f3ec", stroke: "#2f6b4f" },
  yonetici: { fill: "#e8effb", stroke: "#2563eb" },
  sistem: { fill: "#fdf3e3", stroke: "#d97706" },
  bagisci: { fill: "#f3ecfb", stroke: "#7c3aed" },
};

const W = 190;
const H = 74;

const nodes: Node[] = [
  { x: 150, y: 28, n: "1", title: "Video Yükle", sub: "Telefondan kesim videoları", tone: "saha" },
  { x: 370, y: 28, n: "2", title: "Video adı ver", sub: "Örn. Kesim 1, sonra Yükle", tone: "saha" },
  { x: 590, y: 28, n: "3", title: "Depoya kaydedilir", sub: "Yüklenme saati tutulur", tone: "sistem" },
  { x: 150, y: 148, n: "4", title: "Bağışçı kaydı", sub: "K-0001 · grup için G-0001", tone: "yonetici" },
  { x: 370, y: 148, n: "5", title: "Galeri ve Gönder", sub: "Videoyu seç, kodu yaz", tone: "yonetici" },
  { x: 590, y: 148, n: "6", title: "WhatsApp'a gider", sub: "İzleme bağlantısı · saat kaydı", tone: "sistem" },
  { x: 590, y: 268, n: "7", title: "Bağışçı izler", sub: "Bağlantıya tıklar", tone: "bagisci" },
  { x: 370, y: 268, n: "8", title: "Rapor", sub: "Gönderim/izlenme · İndir", tone: "yonetici" },
];

const arrows: [number, number][] = [[0, 1], [1, 2], [2, 4], [3, 4], [4, 5], [5, 6], [6, 7]];

function anchor(a: Node, b: Node) {
  const ax = a.x + W / 2, ay = a.y + H / 2, bx = b.x + W / 2, by = b.y + H / 2;
  if (Math.abs(ay - by) < 10) return ax < bx ? { x1: a.x + W, y1: ay, x2: b.x, y2: by } : { x1: a.x, y1: ay, x2: b.x + W, y2: by };
  if (Math.abs(ax - bx) < 10) return ay < by ? { x1: ax, y1: a.y + H, x2: bx, y2: b.y } : { x1: ax, y1: a.y, x2: bx, y2: b.y + H };
  return ay < by ? { x1: ax, y1: a.y + H, x2: bx + 20, y2: b.y } : { x1: ax, y1: a.y, x2: bx, y2: b.y + H };
}

export function GuideDiagram() {
  return (
    <section className="admin-card">
      <p className="admin-eyebrow">Akış şeması</p>
      <p className="mt-1 text-sm text-[var(--admin-muted)]">Kesim videosunun bağışçıya ulaşana kadar yolu.</p>
      <div className="mt-4 overflow-x-auto">
        <svg aria-label="Kurban video akış şeması" className="min-w-[820px] w-full" role="img" viewBox="0 0 820 372">
          <defs>
            <marker id="gd-arrow" markerHeight="8" markerWidth="8" orient="auto" refX="7" refY="4"><path d="M0 0 L8 4 L0 8 z" fill="#6b7280" /></marker>
          </defs>
          {[{ y: 20, label: "Saha" }, { y: 140, label: "Yönetici" }, { y: 260, label: "Bağışçı / Rapor" }].map((lane) => (
            <g key={lane.label}>
              <rect fill="#f6f7f4" height="90" rx="14" width="810" x="5" y={lane.y - 6} />
              <text fill="#6b7280" fontSize="12" fontWeight="600" x="18" y={lane.y + 42}>{lane.label}</text>
            </g>
          ))}
          {arrows.map(([from, to]) => {
            const a = anchor(nodes[from], nodes[to]);
            return <line key={`${from}-${to}`} markerEnd="url(#gd-arrow)" stroke="#6b7280" strokeWidth="1.8" x1={a.x1} x2={a.x2} y1={a.y1} y2={a.y2} />;
          })}
          {nodes.map((node) => {
            const t = tones[node.tone];
            return (
              <g key={node.n}>
                <rect fill={t.fill} height={H} rx="12" stroke={t.stroke} strokeWidth="1.6" width={W} x={node.x} y={node.y} />
                <circle cx={node.x + 18} cy={node.y + 18} fill={t.stroke} r="11" />
                <text fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle" x={node.x + 18} y={node.y + 22}>{node.n}</text>
                <text fill="#1f2937" fontSize="14" fontWeight="700" x={node.x + 36} y={node.y + 23}>{node.title}</text>
                <text fill="#4b5563" fontSize="11.5" x={node.x + 14} y={node.y + 50}>{node.sub}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <ul className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--admin-muted)]">
        {([["saha", "Saha (Ahmet)"], ["yonetici", "Yönetici (Mehmet)"], ["sistem", "Sistem"], ["bagisci", "Bağışçı"]] as const).map(([tone, label]) => (
          <li className="flex items-center gap-1.5" key={tone}><span className="size-3 rounded" style={{ background: tones[tone].fill, border: `1.5px solid ${tones[tone].stroke}` }} />{label}</li>
        ))}
      </ul>
    </section>
  );
}
