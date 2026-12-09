// Oddiy hash router: #bosh, #test, ...
import { useEffect, useState } from "react";

const ROUTES = ["bosh", "organish", "test", "suhbat", "ish", "natijalar", "sozlamalar"];

const read = () => {
  const name = window.location.hash.slice(1);
  return ROUTES.includes(name) ? name : "bosh";
};

export function go(route) {
  window.location.hash = route;
}

export function useRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
