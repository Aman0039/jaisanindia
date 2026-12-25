/** Six flat drawings, 200 wide, standing on a floor at y = 222. currentColor is the moving part. */
const INK = "var(--ink)";
const PAPER = "var(--paper)";
const row = (count: number) => Array.from({ length: count }, (_, i) => i);

const Source = () => (
  <>
    <path d="M44 40h112v74l-38 52v30H82v-30L44 114Z" fill={INK} />
    <path d="M58 72h84v38l-34 46H92l-34-46Z" fill="currentColor" />
    <path d="M62 222V130M138 222V130" stroke={INK} strokeWidth="7" />
    <rect x="36" y="32" width="128" height="12" rx="3" fill={INK} />
  </>
);

const Match = () => (
  <>
    <rect x="34" y="176" width="132" height="46" rx="5" fill={INK} />
    <path d="M100 74 52 176h96Z" fill="currentColor" opacity=".45" />
    <rect x="70" y="36" width="60" height="44" rx="6" fill={INK} />
    <rect x="50" y="164" width="100" height="14" rx="2" fill="currentColor" />
    <circle cx="146" cy="200" r="6" fill={PAPER} />
  </>
);

const Compound = () => (
  <>
    <path d="M22 62h56l-16 48H38Z" fill={INK} />
    <rect x="6" y="110" width="194" height="70" rx="6" fill={INK} />
    <rect x="16" y="120" width="184" height="50" fill={PAPER} />
    <g fill="currentColor">
      <rect x="16" y="130" width="184" height="6" /><rect x="16" y="154" width="184" height="6" />
      {row(12).map((i) => <g key={i}><path d={`M${20 + i * 15.4} 121h6l6 24h-6Z`} /><path d={`M${26 + i * 15.4} 145h6l-6 24h-6Z`} /></g>)}
    </g>
    <path d="M44 180v42M160 180v42" stroke={INK} strokeWidth="12" />
  </>
);

const Cut = () => (
  <>
    <path d="M0 128h26l14 40h74l12-40h14" fill="none" stroke="currentColor" strokeWidth="7" />
    <path d="M0 145h22l14 34h82l12-34h10" fill="none" stroke="currentColor" strokeWidth="7" />
    <path d="M22 152h108v58H22Z" fill={INK} opacity=".2" />
    <path d="M22 152v58h108v-58" fill="none" stroke={INK} strokeWidth="7" />
    <rect x="138" y="92" width="52" height="80" rx="6" fill={INK} />
    <circle cx="164" cy="132" r="17" fill={PAPER} /><path d="M164 115v34M147 132h34" stroke={INK} strokeWidth="6" />
    {row(5).map((i) => <circle key={i} cx={152 + (i % 3) * 12} cy={184 + Math.floor(i / 3) * 13 + (i % 2) * 5} r="5" fill="currentColor" />)}
    <path d="M36 210v12M116 210v12" stroke={INK} strokeWidth="8" />
  </>
);

const Test = () => (
  <>
    <rect x="26" y="54" width="148" height="112" rx="6" fill={INK} />
    <rect x="38" y="66" width="124" height="88" fill={PAPER} />
    <path d="M38 136c24 0 26-8 40-34s22-26 34-8 20 30 50 12v48H38Z" fill="currentColor" />
    <path d="M100 166v36" stroke={INK} strokeWidth="12" /><rect x="58" y="200" width="84" height="22" rx="4" fill={INK} />
  </>
);

const Ship = () => (
  <>
    <path d="M52 66h96l10 20-6 136H48L42 86Z" fill={INK} />
    <rect x="50" y="54" width="100" height="16" rx="3" fill={INK} />
    <rect x="62" y="108" width="76" height="72" fill="currentColor" />
    <path d="M72 124h40M72 138h54M72 152h30" stroke={PAPER} strokeWidth="5" />
  </>
);

export const machines: Record<string, () => React.ReactNode> = { source: Source, match: Match, compound: Compound, cut: Cut, test: Test, ship: Ship };
