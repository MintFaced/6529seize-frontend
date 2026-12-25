import { useId, type ReactNode } from "react";

export type PersonaId = "crypto" | "cio" | "executive";

export const PERSONA_ACCENT: Readonly<Record<PersonaId, string>> = {
  crypto: "#F2A65A",
  cio: "#84ADFF",
  executive: "#5FD0A5",
};

/** Three scenes, one style: a person in front of what they look after. */
export function PersonaArt({
  persona,
  className,
}: {
  readonly persona: PersonaId;
  readonly className?: string | undefined;
}) {
  const id = useId().replaceAll(":", "");
  const accent = PERSONA_ACCENT[persona];
  const glow = `${id}-glow`;
  const fade = `${id}-fade`;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 220"
      preserveAspectRatio="xMidYMax slice"
      className={className}
    >
      <defs>
        <radialGradient id={glow} cx="50%" cy="58%" r="62%">
          <stop offset="0" stopColor={accent} stopOpacity=".34" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={fade} x1="0" x2="0" y1="0" y2="1">
          <stop offset=".62" stopColor="#0b0b0d" stopOpacity="0" />
          <stop offset="1" stopColor="#0b0b0d" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="#101014" />
      <rect width="400" height="220" fill={`url(#${glow})`} />
      {SCENES[persona](accent)}
      <rect width="400" height="220" fill={`url(#${fade})`} />
    </svg>
  );
}

const SKIN = { light: "#D9A98A", mid: "#A9744F", deep: "#7A4E35" } as const;

/** Head and neck, lit from the left. */
function Head({
  skin,
  shade,
}: {
  readonly skin: string;
  readonly shade: string;
}) {
  return (
    <>
      <path d="M184 122h32v32c0 9-32 9-32 0z" fill={shade} />
      <path
        d="M171 84c0-22 12-35 29-35s29 13 29 35c0 25-13 45-29 45s-29-20-29-45z"
        fill={skin}
      />
      <path
        d="M206 49.5c14 3 23 15 23 34.5 0 25-13 45-29 45 14-12 18-52 6-79.5z"
        fill={shade}
        opacity=".55"
      />
    </>
  );
}

const SCENES: Readonly<Record<PersonaId, (accent: string) => ReactNode>> = {
  crypto: (accent) => (
    <>
      {/* a fan of cards on each side */}
      {[
        { x: 66, y: 62, turn: -14, tone: "#2A2A31" },
        { x: 92, y: 50, turn: -5, tone: "#35353E" },
        { x: 286, y: 48, turn: 6, tone: "#35353E" },
        { x: 312, y: 60, turn: 15, tone: "#2A2A31" },
      ].map(({ x, y, turn, tone }) => (
        <g key={x} transform={`rotate(${turn} ${x} ${y + 60})`}>
          <rect x={x - 28} y={y} width="62" height="86" rx="6" fill={tone} />
          <path
            d={`M${x - 20} ${y + 58}l16-22 11 13 9-10 11 19z`}
            fill={accent}
            opacity=".7"
          />
          <circle cx={x + 18} cy={y + 20} r="6" fill={accent} />
          <rect
            x={x - 20}
            y={y + 67}
            width="30"
            height="4"
            rx="2"
            fill="#5E5E69"
          />
        </g>
      ))}
      {/* hood behind the head */}
      <path d="M148 150c-4-62 14-116 52-116s56 54 52 116z" fill="#3B3B45" />
      <path
        d="M200 34c38 0 56 54 52 116h-26c12-50 4-96-26-116z"
        fill="#2C2C34"
      />
      <Head skin={SKIN.light} shade="#B98568" />
      <path
        d="M170 82c-2-24 12-36 31-36 20 0 31 12 28 34-10-2-19-8-25-17-7 11-19 18-34 19z"
        fill="#2B1E19"
      />
      {/* hoodie */}
      <path
        d="M96 220c4-42 26-60 64-70 10 16 24 24 40 24s30-8 40-24c38 10 60 28 64 70z"
        fill="#4A4A56"
      />
      <path
        d="M240 150c38 10 60 28 64 70h-62c10-26 8-48-2-70z"
        fill="#393943"
      />
      <path
        d="M160 150c10 16 24 24 40 24s30-8 40-24l6 5c-9 20-26 31-46 31s-37-11-46-31z"
        fill="#2C2C34"
      />
      <path
        d="M186 184v26M214 184v26"
        stroke="#D9D9DE"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  cio: (accent) => (
    <>
      {/* racks, and the links between them */}
      {[44, 304].map((x) => (
        <g key={x}>
          <rect x={x} y="42" width="56" height="178" rx="5" fill="#1D1D23" />
          {Array.from({ length: 9 }, (_, row) => (
            <g key={row}>
              <rect
                x={x + 7}
                y={52 + row * 18}
                width="42"
                height="11"
                rx="2"
                fill="#2E2E37"
              />
              <circle
                cx={x + 14}
                cy={57.5 + row * 18}
                r="2.2"
                fill={row % 4 === 2 ? "#F2A65A" : accent}
              />
              <rect
                x={x + 24}
                y={56 + row * 18}
                width="19"
                height="3"
                rx="1.5"
                fill="#474752"
              />
            </g>
          ))}
        </g>
      ))}
      <g stroke={accent} strokeOpacity=".55" strokeWidth="1.5" fill="none">
        <path d="M100 72l40-28 60-14 60 14 44 28M140 44l-8 52-32 26M260 44l10 54 34 26" />
      </g>
      {[
        [140, 44],
        [200, 30],
        [260, 44],
        [132, 96],
        [270, 98],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="5" fill={accent} />
      ))}
      {/* long dark hair behind */}
      <path
        d="M160 142c-6-58 6-99 40-99s46 41 40 99c-8 14-72 14-80 0z"
        fill="#1F1614"
      />
      <Head skin={SKIN.mid} shade="#875A3C" />
      <path
        d="M169 88c-4-30 9-44 31-44s35 14 31 44c-7-16-14-24-23-29-9 9-26 13-39 29z"
        fill="#2A1D19"
      />
      {/* glasses */}
      <g fill="#0e0e12" fillOpacity=".28" stroke="#F1F1F3" strokeWidth="2.4">
        <rect x="176" y="83" width="20" height="14" rx="5" />
        <rect x="204" y="83" width="20" height="14" rx="5" />
        <path d="M196 88h8" />
      </g>
      {/* shirt and lanyard */}
      <path
        d="M100 220c4-40 26-58 72-70l28 22 28-22c46 12 68 30 72 70z"
        fill="#33436B"
      />
      <path
        d="M228 150c46 12 68 30 72 70h-66c10-24 8-46-6-70z"
        fill="#273454"
      />
      <path
        d="M172 150l28 22-13 15-22-33zM228 150l-28 22 13 15 22-33z"
        fill="#4C6097"
      />
      <path d="M178 176l20 36M222 176l-20 36" stroke={accent} strokeWidth="3" />
      <rect x="190" y="205" width="20" height="15" rx="2" fill="#F1F1F3" />
    </>
  ),
  executive: (accent) => (
    <>
      {/* a city, some windows lit */}
      {[
        [18, 98, 44],
        [66, 66, 40],
        [110, 112, 34],
        [262, 100, 36],
        [302, 56, 42],
        [348, 86, 40],
      ].map(([x = 0, y = 0, width = 0], tower) => (
        <g key={x}>
          <rect
            x={x}
            y={y}
            width={width}
            height={220 - y}
            fill={tower % 2 ? "#24242B" : "#1C1C22"}
          />
          {Array.from({ length: 18 }, (_, i) => {
            const wx = x + 6 + (i % 3) * ((width - 12) / 3);
            const wy = y + 9 + Math.floor(i / 3) * 16;
            return (
              <rect
                key={i}
                x={wx}
                y={wy}
                width="6"
                height="8"
                fill={(i * 7 + tower * 5) % 4 === 0 ? accent : "#3A3A44"}
                opacity={(i * 7 + tower * 5) % 4 === 0 ? 0.9 : 0.7}
              />
            );
          })}
        </g>
      ))}
      <Head skin={SKIN.deep} shade="#5B3826" />
      <path
        d="M170 80c-3-25 11-35 30-35s33 10 30 35c-4-9-7-14-11-17-12 4-27 4-39 0-4 4-7 9-10 17z"
        fill="#C9C9CF"
      />
      <path
        d="M173 98c2 24 13 35 27 35s25-11 27-35c-4 8-9 11-14 12-8-3-18-3-26 0-5-1-10-4-14-12z"
        fill="#B4B4BC"
      />
      <path
        d="M192 115c5 3 11 3 16 0"
        stroke="#5B3826"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* jacket, shirt, tie */}
      <path
        d="M94 220c4-42 28-60 78-72l28 18 28-18c50 12 74 30 78 72z"
        fill="#2B2F38"
      />
      <path
        d="M228 148c50 12 74 30 78 72h-68c12-26 8-50-10-72z"
        fill="#20232A"
      />
      <path d="M176 147l24 73 24-73-24 19z" fill="#F1F1F3" />
      <path d="M194 170h12l5 50h-22z" fill={accent} />
      <path
        d="M172 148l28 72-34-26-9-12 6-6zM228 148l-28 72 34-26 9-12-6-6z"
        fill="#3A404C"
      />
    </>
  ),
};
