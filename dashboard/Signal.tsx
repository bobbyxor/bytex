import { pairs, price } from "./data";
// A diagram, not an interpolated time series. Labels are from the spike fixture.
export function Signal() {
  const incident = pairs[1].Decisions[2];
  return (
    <figure className="signal">
      <svg
        viewBox="0 0 640 460"
        role="img"
        aria-label={`Schematic of synthetic price divergence: observed ${incident.Close}, reference ${incident.Reference} USDT. Entry blocked.`}
      >
        <defs>
          <pattern
            id="dots"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="1" fill="#8bb9c5" opacity=".28" />
          </pattern>
          <radialGradient id="fade">
            <stop offset="0" stopColor="white" />
            <stop offset=".6" stopColor="white" />
            <stop offset="1" stopColor="black" />
          </radialGradient>
          <mask id="edge">
            <ellipse cx="318" cy="225" rx="363" ry="225" fill="url(#fade)" />
          </mask>
          <linearGradient id="line">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".17" stopColor="white" />
            <stop offset=".84" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="ends">
            <rect width="640" height="460" fill="url(#line)" />
          </mask>
          <filter id="glow" x="-30%" y="-40%" width="160%" height="180%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <rect width="640" height="460" fill="url(#dots)" mask="url(#edge)" />
        <g mask="url(#ends)">
          {[0, 1].map((k) => (
            <g key={k} fill="none" stroke={k ? "#79cbff" : "#5bf3c1"}>
              {Array.from({ length: 33 }, (_, i) => {
                const t = i / 32,
                  a = k ? 1 : -1;
                const path = `M-4 ${246 + 60 * t + a * 12} C65 ${243 + t * 80} 73 ${178 - t * 55} 136 ${208 + t * 35} S201 ${300 - t * 70} 248 ${236 + t * 40} C286 ${187 + t * 42} 294 ${k ? 265 + t * 78 : 83 + t * 205} 337 ${k ? 269 + t * 77 : 93 + t * 175} S394 ${327 - t * 80} 455 ${253 + t * 45} S530 ${170 + 85 * t} 564 ${207 + t * 48} S617 ${259 - t * 60} 657 ${224 + t * 30}`;
                return (
                  <g key={i}>
                    {!i && (
                      <path
                        d={path}
                        filter="url(#glow)"
                        strokeWidth="5"
                        opacity=".48"
                      />
                    )}
                    <path
                      d={path}
                      opacity={i ? 0.48 - 0.35 * t : 1}
                      strokeWidth={i ? 0.95 : 2.8}
                    />
                  </g>
                );
              })}
            </g>
          ))}
        </g>
        <g stroke="#ffbc68">
          <path d="M337 93V357" strokeDasharray="4 5" />
          <path d="M330 93h14M330 269h14" />
        </g>
        {[
          [93, "#61f5c2", "PRIMARY", incident.Close],
          [269, "#82cbff", "REFERENCE", incident.Reference],
        ].map(([y, c, label, v]) => (
          <g key={y} transform={`translate(337 ${y})`}>
            <circle r="15" fill={String(c)} opacity=".15" />
            <circle r="6" fill="#0c171d" stroke={String(c)} strokeWidth="3" />
            <path
              d="M9 -6l27 -27h30"
              stroke={String(c)}
              strokeWidth="1"
              fill="none"
            />
            <text
              x="76"
              y="-40"
              fontSize="13"
              letterSpacing="1.3"
              fill={String(c)}
            >
              {label}
            </text>
            <text x="76" y="-18" fontSize="20" fill="white">
              {price(Number(v))}
            </text>
          </g>
        ))}
        <g transform="translate(244 357)">
          <rect
            width="186"
            height="36"
            rx="6"
            fill="#271f17"
            stroke="#936636"
          />
          <circle
            cx="22"
            cy="18"
            r="7"
            stroke="#ffc478"
            fill="none"
            strokeWidth="2"
          />
          <path d="M17 23l10-10" stroke="#ffc478" strokeWidth="2" />
          <text x="41" y="23" fontSize="14" letterSpacing="1.35" fill="#ffc478">
            ENTRY BLOCKED
          </text>
        </g>
      </svg>
      <figcaption>Fig. 01　/　Synthetic divergence · USDT</figcaption>
    </figure>
  );
}
