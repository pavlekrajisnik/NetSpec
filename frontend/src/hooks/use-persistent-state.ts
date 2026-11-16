import { type Dispatch, type SetStateAction, useEffect, useState } from "react";

/**
 * Isto kao useState, ali se vrijednost čuva u localStorage pod datim ključem,
 * pa preživi osvježavanje stranice i zatvaranje pregledača.
 *
 * "sanitize" dobije ono što je pročitano iz skladišta (može biti bilo šta – stara
 * verzija podataka, ručno izmijenjeno…) i mora vratiti ispravnu vrijednost.
 */
export function usePersistentState<T>(
  key: string,
  sanitize: (raw: unknown) => T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return sanitize(stored === null ? undefined : JSON.parse(stored));
    } catch {
      // nema pristupa skladištu (privatni režim) ili je zapis pokvaren
      return sanitize(undefined);
    }
  });

  // svaka promjena se upiše u skladište
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // skladište je puno ili nedostupno – stanje i dalje radi u memoriji
    }
  }, [key, value]);

  return [value, setValue];
}
