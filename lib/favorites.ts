import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'seeket-favoritos';

function readFavorites(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    setFavoriteIds(readFavorites());
  }, []);

  const toggleFavorite = useCallback((profileId: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(profileId)
        ? prev.filter((id) => id !== profileId)
        : [...prev, profileId];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore quota / private mode */
      }
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (profileId: string) => favoriteIds.includes(profileId),
    [favoriteIds],
  );

  const clearFavorites = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    } catch {
      /* ignore */
    }
    setFavoriteIds([]);
  }, []);

  return { favoriteIds, toggleFavorite, isFavorite, clearFavorites };
}
