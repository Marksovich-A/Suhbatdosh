// public/data ichidagi JSON bazalarni kerak bo'lganda yuklaydi va keshlaydi.
import { useEffect, useState } from "react";

const cache = new Map();

export function loadJson(name) {
  if (!cache.has(name)) {
    const request = fetch(`./data/${name}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .catch((error) => {
        cache.delete(name); // keyingi urinishda qayta yuklanadi
        throw error;
      });
    cache.set(name, request);
  }
  return cache.get(name);
}

export function useJson(name) {
  const [result, setResult] = useState({ name: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    loadJson(name).then(
      (data) => alive && setResult({ name, data, error: null }),
      (error) => alive && setResult({ name, data: null, error }),
    );
    return () => {
      alive = false;
    };
  }, [name, attempt]);

  const current = result.name === name;
  return {
    data: current ? result.data : null,
    error: current ? result.error : null,
    retry: () => {
      setResult({ name: null, data: null, error: null });
      setAttempt((n) => n + 1);
    },
  };
}
