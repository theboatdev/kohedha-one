// Graphics redrawn from the plans deck. Coordinates are the slide's own (1456 x 819),
// so they can be checked against it. No prices belong in here.
const C = {
  black: '#111111',
  card: '#1c1c1c',
  yellow: '#f5e642',
  red: '#c8281a',
  darkRed: '#8f1c12',
  cream: '#f3ebdd',
  white: '#ffffff',
  tan: '#b3a88f',
  line: '#d9d4c7',
  brown: '#6b4629',
};

/** A ticket with a bite out of each end. */
function ticketPath(x: number, y: number, w: number, h: number, r: number) {
  const gap = (h - 2 * r) / 2;
  return `M${x} ${y}h${w}v${gap}a${r} ${r} 0 0 0 0 ${2 * r}v${gap}h${-w}v${-gap}a${r} ${r} 0 0 0 0 ${-2 * r}Z`;
}

/** A wristband seen from just above. */
function Band({ cx, top, rx, ry, depth, color, hole }: Readonly<{ cx: number; top: number; rx: number; ry: number; depth: number; color: string; hole: string }>) {
  return (
    <>
      <path
        d={`M${cx - rx} ${top}a${rx} ${ry} 0 0 1 ${2 * rx} 0v${depth}a${rx} ${ry} 0 0 1 ${-2 * rx} 0Z`}
        fill={color}
      />
      <ellipse cx={cx} cy={top} rx={rx * 0.76} ry={ry * 0.6} fill={hole} />
    </>
  );
}

const icons = {
  ticket: (
    <svg viewBox="133 303 95 55" className="w-10">
      <path d={ticketPath(133, 303, 95, 55, 11.5)} fill={C.yellow} />
      <path d="M153 323h29M153 338h18" stroke={C.black} strokeWidth="6" strokeLinecap="round" />
      <path d="M200 308v46" stroke={C.black} strokeWidth="4" strokeDasharray="6 7" />
    </svg>
  ),
  cash: (
    <svg viewBox="453 298 98 58" className="w-10">
      <rect x="453" y="298" width="98" height="58" rx="6" fill={C.cream} />
      <circle cx="502" cy="327" r="17" fill={C.brown} />
      <circle cx="469" cy="327" r="5.5" fill={C.brown} />
      <circle cx="535" cy="327" r="5.5" fill={C.brown} />
    </svg>
  ),
  band: (
    <svg viewBox="786 299 74 64" className="w-9">
      <Band cx={823} top={325} rx={37} ry={25} depth={12} color={C.red} hole={C.black} />
      <rect x="814" y="343" width="19" height="19" rx="3" fill={C.cream} />
    </svg>
  ),
  report: (
    <svg viewBox="1112 281 68 92" className="h-10">
      <path d="M1112 281h48l20 20v72h-68Z" fill={C.cream} />
      <path d="M1160 281v20h20Z" fill={C.tan} />
      <path d="M1125 320h40M1125 337h40M1125 353h22" stroke={C.black} strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  ),
};

export type IconName = keyof typeof icons;

export function GateIcon({ name }: Readonly<{ name: IconName }>) {
  return (
    <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-panel bg-black">
      {icons[name]}
    </span>
  );
}

function Panel({ label, caption, background, children }: Readonly<{ label: string; caption: string; background: string; children: React.ReactNode }>) {
  return (
    <figure>
      <svg viewBox="813 243 546 424" role="img" aria-label={label} className="block w-full rounded-panel" style={{ background }}>
        {children}
      </svg>
      <figcaption className="mt-2 text-sm">{caption}</figcaption>
    </figure>
  );
}

export function TicketsArt() {
  const rows = [
    ['Early', C.yellow, C.black, 318],
    ['Regular', C.red, C.white, 429],
    ['Late', C.black, C.white, 540],
  ] as const;
  return (
    <Panel label="Three ticket types, each with its own colour of wristband" caption="Example tickets" background={C.cream}>
      <g fill={C.black} fontSize="24" fontWeight="700">
        <text x="849" y="284">Tickets</text>
        <text x="1217" y="284">Bands</text>
      </g>
      {rows.map(([name, color, ink, y]) => (
        <g key={name}>
          <path d={ticketPath(849, y, 304, 82, 14)} fill={color} />
          <path d={`M1083 ${y + 8}v66`} stroke={ink} strokeWidth="3" strokeDasharray="6 8" />
          <text x="879" y={y + 52} fill={ink} fontSize="30" fontWeight="800">
            {name}
          </text>
          <Band cx={1253} top={y + 32} rx={53} ry={28} depth={20} color={color} hole={C.cream} />
        </g>
      ))}
    </Panel>
  );
}

export function TillArt() {
  return (
    <Panel label="A till with cash, card and bank buttons on a cash drawer" caption="Illustration, not the app screen" background={C.card}>
      <rect x="927" y="285" width="318" height="205" rx="14" fill={C.cream} />
      <rect x="945" y="303" width="282" height="169" rx="6" fill={C.black} />
      <path d={ticketPath(969, 330, 113, 47, 10)} fill={C.yellow} />
      <Band cx={1161} top={340} rx={43} ry={22} depth={18} color={C.red} hole={C.black} />
      {['Cash', 'Card', 'Bank'].map((label, i) => (
        <g key={label}>
          <rect x={960 + i * 86.5} y="412" width="79" height="46" rx="6" fill={i === 0 ? C.yellow : C.cream} />
          <text x={999.5 + i * 86.5} y="443" textAnchor="middle" fontSize="22" fontWeight="700" fill={C.black}>
            {label}
          </text>
        </g>
      ))}
      <rect x="1063" y="490" width="46" height="34" fill={C.tan} />
      <path d="M881 523h410l25 102H856Z" fill={C.red} />
      <rect x="1002" y="559" width="168" height="13" rx="6.5" fill={C.darkRed} />
    </Panel>
  );
}

export function ReportArt() {
  const rows = [
    ['Ticket types', 159, C.yellow],
    ['Payments', 121, C.red],
    ['Cashiers', 140, C.black],
    ['Bands', 106, C.yellow],
    ['Expenses', 68, C.red],
  ] as const;
  return (
    <Panel label="An event report listing ticket types, payments, cashiers, bands and expenses" caption="Example layout" background={C.black}>
      <rect x="896" y="276" width="380" height="391" fill={C.white} />
      <rect x="896" y="276" width="380" height="11" fill={C.red} />
      <text x="927" y="329" fontSize="32" fontWeight="800" fill={C.black}>
        Event report
      </text>
      {rows.map(([label, width, color], i) => (
        <g key={label}>
          <text x="927" y={389 + i * 56} fontSize="23" fontWeight="700" fill={C.black}>
            {label}
          </text>
          <rect x="1086" y={372 + i * 56} width={width} height="20" rx="3" fill={color} />
          <path d={`M927 ${410 + i * 56}h318`} stroke={C.line} strokeWidth="2" />
        </g>
      ))}
    </Panel>
  );
}
