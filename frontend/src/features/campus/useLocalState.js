import { useEffect, useState } from "react";

/** useState that persists to localStorage, namespaced per user so accounts don't share data. */
const useLocalState = (key, initial, userId) => {
  const storageKey = `th_${key}_${userId || "anon"}`;
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(value)); } catch { /* storage full or blocked */ }
  }, [storageKey, value]);
  return [value, setValue];
};

export const uid = () => Math.random().toString(36).slice(2, 10);
export default useLocalState;
