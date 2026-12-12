import type { ReactNode } from 'react';
import type { Town } from './borghi';

const paths = {
  plus: <path d="M12 4v16M4 12h16" />,
  minus: <path d="M4 12h16" />,
  home: (
    <>
      <path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3m13 5h3a2 2 0 0 0 2-2v-3" />
      <circle cx="12" cy="12" r="4" />
    </>
  ),
  reset: (
    <>
      <path d="M3.2 11a9 9 0 1 1 2.4 7M3 4v7h7" />
    </>
  ),
  close: <path d="M5.5 5.5l13 13m-13 0 13-13" />,
  sound: (
    <>
      <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" />
      <path d="M16 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
    </>
  ),
  mute: (
    <>
      <path d="M2.5 9h4l5-4.2v14.4l-5-4.2h-4z" fill="currentColor" />
      <path d="m16 10 5 5m0-5-5 5" />
    </>
  ),
  help: (
    <>
      <path d="M6.9 7.5C7 4.8 9.3 3.1 12.3 3.1c3.2 0 5.3 1.5 5.3 4.4 0 4.2-5.3 3.9-5.3 7.3" strokeWidth="3.1" />
      <circle cx="12.3" cy="19.6" r="1.67" fill="currentColor" stroke="none" />
    </>
  ),
  user: (
    <>
      <circle cx="9" cy="7.7" r="4.1" />
      <path d="M1.8 20.4v-1.2A4.4 4.4 0 0 1 6.2 15h5.6a4.4 4.4 0 0 1 4.4 4.2v1.2M19.5 7v6m-3-3h6" />
    </>
  ),
  passport: (
    <>
      <rect x="4.1" y="2.1" width="15.8" height="19.8" rx="2.4" />
      <circle cx="12" cy="10.3" r="4.4" strokeWidth="1.6" />
      <ellipse cx="12" cy="10.3" rx="1.75" ry="4.1" strokeWidth="1.2" />
      <path d="M8 10.3h8M9 18h6" strokeWidth="1.5" />
    </>
  ),
  pin: (
    <path
      d="M12 22C10 19.5 3.7 13 3.7 9.2A8.25 8.25 0 0 1 12 1a8.25 8.25 0 0 1 8.3 8.2C20.3 13 14 19.5 12 22Zm0-9.3a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
      fillRule="evenodd"
      stroke="none"
      fill="currentColor"
    />
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 11v5.3" strokeWidth="2.5" />
      <circle cx="12" cy="7.6" r="1.32" stroke="none" fill="currentColor" />
    </>
  ),
  check: <path d="m4.4 12.3 5.2 5.2L20 6.6" strokeWidth="3.4" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  next: <path d="m9 5 7 7-7 7" />,
  lock: (
    <>
      <path d="M6.8 10V7.7a5.2 5.2 0 0 1 10.4 0V10" />
      <rect x="4.5" y="10" width="15" height="11.6" rx="2.6" />
      <path d="M12 15v2" />
    </>
  ),
  gift: (
    <>
      <path d="M4.5 12v8.3q0 1.2 1.2 1.2h12.6q1.2 0 1.2-1.2V12M12 7.5v14" />
      <rect x="2.5" y="7.5" width="19" height="4.5" rx="1" />
      <path d="M12 7.5C11 2.3 8 .7 5.8 2.5 3.3 5.4 6.1 7.5 12 7.5Zm0 0c1-5.2 4-6.8 6.2-5 2.5 2.9-.3 5-6.2 5Z" />
    </>
  ),
  ticket: (
    <>
      <path d="M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3a2 2 0 1 0 0 4v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-3a2 2 0 1 0 0-4Z" />
      <path d="M16.5 5v2.2m0 3.4v2.8m0 3.4V19" />
      <path
        d="m10 8.7 1.05 2.09 2.29.36-1.67 1.61.4 2.32L10 14l-2.05 1.08.4-2.32-1.68-1.61 2.31-.36z"
        fill="currentColor"
        strokeWidth=".7"
      />
    </>
  ),
  mail: (
    <>
      <rect x="2.3" y="4.9" width="19.4" height="14.2" rx="2.1" />
      <path d="m3 6.6 9 7 9-7" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M4.3 17.1A9.3 9.3 0 1 1 8 20.5L2.4 22z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M9.3 6.6c-.4-.4-1.2-.5-1.7-.1-1.8 1.7-1.2 4 .9 6.7 2.7 3.2 6.1 4.8 8.6 3.1.5-.4 1.1-1.5.7-2-.3-.4-2.8-1.8-3.3-1.5l-1.2 1.3c-1.1-.4-3.2-2-3.8-3.4l1.2-1.3c.3-.3-1.1-2.4-1.4-2.8Z"
      />
    </>
  ),
  copy: (
    <>
      <rect x="8.2" y="8.3" width="12.7" height="13.4" rx="2.4" />
      <path d="M15.7 5V4a1.7 1.7 0 0 0-1.8-1.7h-9A1.8 1.8 0 0 0 3.1 4v10a2 2 0 0 0 2 2" />
    </>
  ),
  print: (
    <>
      <path d="M6 8V2.5h12V8M6 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <path d="M6 14h12v7.5H6zm12-2.9h.1" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9.6" />
      <path d="M12 6.7v5.7l3.6 2.2" />
    </>
  ),
  trophy: (
    <>
      <path d="M6.2 3h11.6v5c0 4-2.3 7-5.8 7s-5.8-3-5.8-7zM12 15v5m-5 1h10M6.2 5H2v2c0 2.7 2.1 5 5 5m10.8-7H22v2c0 2.7-2.1 5-5 5" />
    </>
  ),
  star: <path fill="currentColor" d="m12 2 2.9 6.3 6.8 1-5 4.9 1.2 6.9-5.9-3.3-6.1 3.3L7 14.2 2.1 9.3l6.9-1z" />,
  book: (
    <>
      <path d="M12 6.4C9 4 5 3 2 4v14.5c4-1.5 7-.5 10 2 3-2.5 6-3.5 10-2V4c-3-1-7 0-10 2.4Zm0 0v14" />
    </>
  ),
  mouse: (
    <>
      <rect x="5.5" y="2" width="13" height="20" rx="6.5" />
      <path d="M12 6v4" />
    </>
  ),
  move: (
    <>
      <path d="M6 5 2 9l4 4M18 5l4 4-4 4M2 9h20M8 19h8" />
    </>
  ),
} satisfies Record<string, ReactNode>;
export type IconName = keyof typeof paths;
export function Icon({ name, size = 22, stroke = 2.15 }: { name: IconName; size?: number; stroke?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {paths[name]}
    </svg>
  );
}

export function Stamp({ town }: { town: Town }) {
  const art = {
    serrapetrona: (
      <>
        <path d="M7.5 24V8h9v16M7 8l5-6 5 6zM7 14h10m-8.5 2h7M10 10v2m4-2v2m-3 12v-5h2v5M7 16l-4 3v5m14-13 5 4v9m-4-8h5m-3 2v2" />
      </>
    ),
    tolentino: (
      <>
        <path d="M4 24V9l-1-2V4h2v2h2V4h2v2h2V4h2v3l-1 2v15M4 9h8m-5 1v3m2-3v3M12 12h11v12M12 17h11m-9 7v-3a2 2 0 0 1 4 0v3m1 0v-3a2 2 0 0 1 4 0M7 24v-5h2v5M16 12V9l2-2 2 2v3" />
      </>
    ),
    sanginesio: (
      <>
        <path d="M4 24V11l7-5 7 5v13M3 11h16M7 24v-4a4 4 0 0 1 8 0v4m-5 0v-3h2v3M18 12V7h5v17M17 7l3.5-5L24 7m-3 2v2" />
        <circle cx="11" cy="14" r="1.4" />
      </>
    ),
    sarnano: (
      <>
        <path d="m1 13 5-8 3 4m2 3 5-9 9 12M3 24v-7l5-4 5 4v7M8 24v-4m5 4V12l3-4 3 4v12m-6-11h6m0 3 4 2v6m-7-9v2" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 26 27"
      width="26"
      height="27"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 24h22" />
      {art[town]}
    </svg>
  );
}

export function GoldTicket({ size = 38 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size * 0.864} viewBox="0 0 44 38" fill="none">
      <g transform="rotate(-21 22 19)">
        <path
          d="M4 8q0-2 2-2h32q2 0 2 2v7a3.2 3.2 0 1 0 0 7v7q0 2-2 2H6q-2 0-2-2v-7a3.2 3.2 0 1 0 0-7Z"
          fill="#ff9821"
          stroke="#93521a"
          strokeWidth="1.4"
        />
        <path
          d="M4 7q0-2 2-2h32q2 0 2 2v7a3.3 3.3 0 1 0 0 7v6q0 2-2 2H6q-2 0-2-2v-6a3.3 3.3 0 1 0 0-7Z"
          fill="#ffcc34"
          stroke="#ffe875"
          strokeWidth="1.4"
        />
        <path d="M11 8h22v18H11Z" stroke="#d4750e" strokeWidth="1.2" strokeDasharray="3 1.75" />
        <path fill="#ad530c" d="m22 10 2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.3-4.5 2.3.9-5-3.6-3.5 5-.7z" />
        <path d="M6 7h21" stroke="#fff6c3" strokeWidth="2" />
      </g>
    </svg>
  );
}

export function Wing({ size = 35 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 36 36">
      <path
        d="M3 25C3 10 20 13 33 3c-1 7-5 12-15 15l9-2c-2 4-5 7-13 7l7 1c-4 5-10 4-13 4l-4 4Z"
        fill="#95e8ff"
        stroke="#d5f6ff"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M4 30C7 15 19 17 30 8 21 18 10 16 9 27Z" fill="#2d92d6" />
      <path d="M10 27c5 0 8-1 9-2-3 0-6 0-9 2" fill="#49b1f5" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <h1 className="wordmark" aria-label="Vola & Vinci sul Borgo">
      <svg viewBox="0 0 275 89" aria-hidden="true" fill="none">
        <g transform="translate(0 8) rotate(-4 140 32)">
          <g
            strokeLinejoin="round"
            transform="skewX(-9)"
            fontFamily="Nunito, sans-serif"
            fontWeight="1000"
            fontSize="48"
            letterSpacing="-2.35"
          >
            {[5, 1, 0].map((y, i) => (
              <text
                key={i}
                x="18"
                y={47 + y}
                textLength="244"
                lengthAdjust="spacingAndGlyphs"
                stroke={i === 2 ? 'none' : '#102d4c'}
                strokeWidth={i === 2 ? 0 : 8}
                fill={i === 2 ? '#fffdf1' : '#102d4c'}
              >
                Vola
                <tspan fill={i === 2 ? '#ffca32' : undefined} dx="2.5">
                  &amp;
                </tspan>
                <tspan dx="2.5">Vinci</tspan>
              </text>
            ))}
          </g>
          <path
            d="m40 54 29 1-5 18-33-1 12-8Zm190 0-29 1 5 18 33-1-12-8Z"
            fill="#a73223"
            stroke="#102d4c"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M54 49q81 4 162 0l-4 24q-77 4-154 0Z"
            fill="#e64a29"
            stroke="#102d4c"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <text
            x="136"
            y="68"
            textAnchor="middle"
            fontFamily="Nunito, sans-serif"
            fontWeight="1000"
            fill="#fff9d9"
            fontSize="16"
            letterSpacing="3.3"
          >
            SUL BORGO
          </text>
          <path
            d="M262 3q-2 10-10 11 9 1 10 11 1-10 10-11-9-1-10-11ZM8-1q-1 6-6 7 5 1 6 7 1-6 6-7-5-1-6-7Z"
            fill="#ffcf36"
            stroke="#fff5bd"
            strokeWidth="1.7"
          />
        </g>
      </svg>
    </h1>
  );
}
