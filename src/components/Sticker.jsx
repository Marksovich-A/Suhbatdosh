// Stikerlar: o'zimiz chizgan SVG rasmlar, oq "sirlangan" hoshiya bilan.
const N = "#19297c"; // to'q ko'k
const T = "#1cb4a6"; // feruza
const S = "#ffc247"; // za'faron
const C = "#ff7d6b"; // marjon
const B = "#3b5bdb";
const P = "#93acff";
const W = "#f5f7ff";

const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" };

const ART = {
  flame: (
    <>
      <path d="M24 3c2 9 13 12 13 25a13 13 0 0 1-26 0c0-6 3-10 6-13 0 3 2 5 4 5-1-7 0-12 3-17z" fill={C} />
      <path d="M24 23c3 5 7 8 7 12a7 7 0 0 1-14 0c0-4 4-7 7-12z" fill={S} />
    </>
  ),
  trophy: (
    <>
      <path d="M14 11H7c0 7 4 11 10 11M34 11h7c0 7-4 11-10 11" stroke={S} strokeWidth="3.5" {...line} />
      <path d="M13 6h22v11a11 11 0 0 1-22 0z" fill={S} />
      <path d="M21 27h6v8h-6z" fill="#e0991a" />
      <rect x="13" y="34" width="22" height="9" rx="2.5" fill={N} />
      <path d="M19 11v6" stroke={W} strokeWidth="3" {...line} />
    </>
  ),
  rocket: (
    <>
      <path d="M24 3c9 7 11 18 7 30H17C13 21 15 10 24 3z" fill={P} />
      <circle cx="24" cy="18" r="5" fill={W} stroke={N} strokeWidth="2.5" />
      <path d="M17 23l-9 12 10-2zM31 23l9 12-10-2z" fill={B} />
      <path d="M19 35h10l-5 11z" fill={S} />
    </>
  ),
  mic: (
    <>
      <rect x="16" y="4" width="16" height="26" rx="8" fill={T} />
      <path d="M20 12h4M20 18h4" stroke={W} strokeWidth="2.5" {...line} />
      <path d="M10 22a14 14 0 0 0 28 0M24 36v7M15 44h18" stroke={N} strokeWidth="3.5" {...line} />
    </>
  ),
  laptop: (
    <>
      <rect x="8" y="8" width="32" height="24" rx="3" fill={N} />
      <path d="M17 15l-5 5 5 5M31 15l5 5-5 5M27 13l-6 14" stroke="#3fd9c8" strokeWidth="2.5" {...line} />
      <path d="M4 34h40l-4 6H8z" fill={P} />
    </>
  ),
  coffee: (
    <>
      <path d="M34 22h3a6 6 0 0 1 0 12h-4" stroke={C} strokeWidth="3.5" {...line} />
      <path d="M9 18h26v13a11 11 0 0 1-11 11h-4A11 11 0 0 1 9 31z" fill={C} />
      <path d="M17 4c-3 4 3 6 0 10M26 4c-3 4 3 6 0 10" stroke={N} strokeWidth="2.5" {...line} />
    </>
  ),
  star: (
    <>
      <rect x="10" y="10" width="28" height="28" rx="2" fill={T} />
      <rect x="10" y="10" width="28" height="28" rx="2" fill={T} transform="rotate(45 24 24)" />
      <circle cx="24" cy="24" r="9" fill="#e6f1ff" />
      <path d="M24 18l6 6-6 6-6-6z" fill={S} />
    </>
  ),
  bolt: <path d="M28 3L9 28h12l-3 17 21-27H27z" fill={S} stroke={N} strokeWidth="2.5" strokeLinejoin="round" />,
  book: (
    <>
      <path d="M24 11C20 7 12 7 5 9v29c7-2 15-2 19 2z" fill={P} />
      <path d="M24 11c4-4 12-4 19-2v29c-7-2-15-2-19 2z" fill={B} />
      <path d="M10 17h9M10 23h9M10 29h6M29 17h9M29 23h9" stroke={W} strokeWidth="2.2" {...line} />
    </>
  ),
  target: (
    <>
      <circle cx="22" cy="26" r="19" fill={C} />
      <circle cx="22" cy="26" r="12.5" fill={W} />
      <circle cx="22" cy="26" r="6" fill={C} />
      <path d="M22 26L40 8M33 7h8v8" stroke={N} strokeWidth="3.5" {...line} />
    </>
  ),
  chat: (
    <>
      <path d="M18 20h26v18h-5v7l-9-7H18z" fill={P} />
      <path d="M4 6h32v23H18l-9 8v-8H4z" fill={T} />
      <circle cx="12" cy="17.5" r="2.6" fill={W} />
      <circle cx="20" cy="17.5" r="2.6" fill={W} />
      <circle cx="28" cy="17.5" r="2.6" fill={W} />
    </>
  ),
  medal: (
    <>
      <path d="M13 3l10 18h-9L7 6z" fill={C} />
      <path d="M35 3L25 21h9l7-15z" fill={B} />
      <circle cx="24" cy="31" r="14" fill={S} />
      <path d="M24 22l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2-4.5-4.4 6.2-.9z" fill={W} />
    </>
  ),
  calendar: (
    <>
      <rect x="6" y="9" width="36" height="34" rx="6" fill={W} stroke={N} strokeWidth="2.5" />
      <path d="M6 15a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v5H6z" fill={C} />
      <path d="M15 5v8M33 5v8" stroke={N} strokeWidth="3.5" {...line} />
      <path d="M15 31l6 6 12-12" stroke={T} strokeWidth="4.5" {...line} />
    </>
  ),
  crown: (
    <>
      <path d="M5 13l11 10 8-15 8 15 11-10-5 25H10z" fill={S} stroke={N} strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="10" y="37" width="28" height="6" rx="2.5" fill={C} />
      <circle cx="24" cy="29" r="3.6" fill={C} />
    </>
  ),
  sprout: (
    <>
      <path d="M24 42V22" stroke="#067a70" strokeWidth="4" {...line} />
      <path d="M24 25C22 14 14 10 5 11c1 10 9 16 19 14z" fill={T} />
      <path d="M24 21c1-10 9-15 19-13 0 10-9 16-19 13z" fill="#3fd9c8" />
      <path d="M12 43h24" stroke={N} strokeWidth="4" {...line} />
    </>
  ),
  mountain: (
    <>
      <path d="M32 21V6l11 4.5L32 15" fill={C} stroke={N} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M3 42L18 15l8 14 6-9 13 22z" fill={B} />
      <path d="M18 15l-5 9 4-1 3 3 3-3z" fill={W} />
    </>
  ),
  diamond: (
    <>
      <path d="M12 9h24l9 11-21 24L3 20z" fill="#3fd9c8" />
      <path d="M3 20h42M12 9l6 11 6 24 6-24 6-11M18 20l6-11 6 11" stroke={W} strokeWidth="2" {...line} />
    </>
  ),
  brain: (
    <>
      <path d="M23 7c-6-3-13 1-12 7-6 1-7 10-2 13-2 6 3 12 9 10 0 4 5 5 5 3z" fill="#ff9fb2" />
      <path d="M25 7c6-3 13 1 12 7 6 1 7 10 2 13 2 6-3 12-9 10 0 4-5 5-5 3z" fill={C} />
      <path d="M17 16c3 0 4 3 3 6M13 28c3-2 7-1 8 2M31 16c-3 0-4 3-3 6M35 28c-3-2-7-1-8 2" stroke={W} strokeWidth="2.2" {...line} />
    </>
  ),
  briefcase: (
    <>
      <path d="M17 14v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4" stroke={N} strokeWidth="3.5" {...line} />
      <rect x="5" y="14" width="38" height="28" rx="5" fill={T} />
      <path d="M5 26h38" stroke="#067a70" strokeWidth="3" />
      <rect x="20" y="22" width="8" height="8" rx="2" fill={S} />
    </>
  ),
};

export default function Sticker({ name, size = 56, tilt = 0, className = "", label }) {
  return (
    <span
      className={`sticker ${className}`}
      style={{ "--size": `${size}px`, "--tilt": `${tilt}deg` }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 48 48">{ART[name]}</svg>
    </span>
  );
}
