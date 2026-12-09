import { useStore, streakInfo, totalXp } from "../lib/store";
import Icon from "./Icon";
import Sticker from "./Sticker";

const LINKS = [
  { route: "bosh", label: "Bosh", icon: "home" },
  { route: "organish", label: "O'rganish", icon: "learn" },
  { route: "test", label: "Test", icon: "test" },
  { route: "suhbat", label: "Suhbat", icon: "mic" },
  { route: "ish", label: "Ishga yordam", short: "Ish", icon: "work" },
];

export function TopBar({ route, theme, onTheme }) {
  const { state } = useStore();
  const { current } = streakInfo(state.visits);
  return (
    <header className="topbar">
      <a href="#bosh" className="brand">
        <Sticker name="star" size={34} tilt={-8} />
        <span>Suhbatdosh</span>
      </a>
      <nav className="toplinks" aria-label="Bo'limlar">
        {LINKS.map((link) => (
          <a key={link.route} href={`#${link.route}`} aria-current={route === link.route ? "page" : undefined}>
            {link.label}
          </a>
        ))}
      </nav>
      <div className="topbar-end">
        <a href="#natijalar" className="chip" aria-label={`Natijalar: ${current} kunlik kombo, ${totalXp(state)} ball`} aria-current={route === "natijalar" ? "page" : undefined}>
          <span className="chip-flame">
            <Sticker name="flame" size={26} />
          </span>
          <strong>{current}</strong>
          <span className="chip-xp">{totalXp(state)} ball</span>
        </a>
        <button type="button" className="icon-button" onClick={onTheme} aria-label={theme === "dark" ? "Yorug' mavzu" : "Tungi mavzu"}>
          <Icon name={theme === "dark" ? "sun" : "moon"} />
        </button>
        <a href="#sozlamalar" className="icon-button" aria-label="Sozlamalar" aria-current={route === "sozlamalar" ? "page" : undefined}>
          <Icon name="gear" />
        </a>
      </div>
    </header>
  );
}

export function TabBar({ route }) {
  return (
    <nav className="tabbar" aria-label="Bo'limlar">
      {LINKS.map((link) => (
        <a key={link.route} href={`#${link.route}`} aria-current={route === link.route ? "page" : undefined}>
          <Icon name={link.icon} />
          <span>{link.short || link.label}</span>
        </a>
      ))}
    </nav>
  );
}
