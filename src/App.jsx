import { Activity, useEffect, useState } from "react";
import { StoreProvider } from "./lib/store";
import { useRoute } from "./lib/route";
import { TabBar, TopBar } from "./components/Nav";
import Home from "./pages/Home";
import Learn from "./pages/Learn";
import Test from "./pages/Test";
import Interview from "./pages/Interview";
import Career from "./pages/Career";
import Results from "./pages/Results";
import Settings from "./pages/Settings";

const THEME_KEY = "suhbatdosh:theme";

// Boshlang'ich mavzuni index.html'dagi kichik skript qo'yadi
function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "dark");

  // Tashqaridan (masalan, Claude oynasidan) mavzu almashsa, holat ham yangilanadi
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setTheme(root.dataset.theme || "dark"));
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  // Faqat foydalanuvchi o'zi tanlaganda eslab qolinadi
  const choose = (next) => {
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // saqlanmasa ham mavzu ishlaydi
    }
  };
  return [theme, choose];
}

export default function App() {
  const route = useRoute();
  const [theme, setTheme] = useTheme();

  return (
    <StoreProvider>
      <TopBar route={route} theme={theme} onTheme={() => setTheme(theme === "dark" ? "light" : "dark")} />
      <main className="page">
        {route === "bosh" && <Home />}
        {route === "organish" && <Learn />}
        {/* Test va suhbat boshqa bo'limga o'tganda ham holatini saqlab qoladi */}
        <Activity mode={route === "test" ? "visible" : "hidden"}>
          <Test />
        </Activity>
        <Activity mode={route === "suhbat" ? "visible" : "hidden"}>
          <Interview />
        </Activity>
        {route === "ish" && <Career />}
        {route === "natijalar" && <Results />}
        {route === "sozlamalar" && <Settings theme={theme} onTheme={setTheme} />}
      </main>
      <TabBar route={route} />
    </StoreProvider>
  );
}
