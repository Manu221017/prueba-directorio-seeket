import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { useFavorites } from './favorites';

const STORAGE_KEY = 'seeket-favoritos';

function setLocalStorage(items: string[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function clearLocalStorage() {
  window.localStorage.removeItem(STORAGE_KEY);
}

async function renderHookResult<T>(hook: () => T): Promise<T> {
  let result: T | undefined;
  function Probe() {
    result = hook();
    return null;
  }
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(createElement(Probe));
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  return result as T;
}

describe('useFavorites', () => {
  beforeEach(() => {
    clearLocalStorage();
    vi.spyOn(window.localStorage, 'setItem');
    vi.spyOn(window.localStorage, 'getItem');
    vi.spyOn(window.localStorage, 'removeItem');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearLocalStorage();
  });

  it('inicia con lista vacía cuando no hay nada en localStorage', async () => {
    const { favoriteIds } = await renderHookResult(() => useFavorites());
    expect(favoriteIds).toEqual([]);
  });

  it('lee favoritos existentes de localStorage', async () => {
    setLocalStorage(['profile-1', 'profile-2']);
    const { favoriteIds } = await renderHookResult(() => useFavorites());
    expect(favoriteIds).toEqual(['profile-1', 'profile-2']);
  });

  it('toggleFavorite agrega un perfil que no estaba favorito', async () => {
    const { toggleFavorite } = await renderHookResult(() => useFavorites());
    act(() => {
      toggleFavorite('profile-1');
    });
    const raw = window.localStorage.getItem(STORAGE_KEY);
    expect(JSON.parse(raw ?? '[]')).toEqual(['profile-1']);
  });

  it('toggleFavorite remueve un perfil que ya estaba favorito', async () => {
    setLocalStorage(['profile-1']);
    const { toggleFavorite } = await renderHookResult(() => useFavorites());
    act(() => {
      toggleFavorite('profile-1');
    });
    const raw = window.localStorage.getItem(STORAGE_KEY);
    expect(JSON.parse(raw ?? '[]')).toEqual([]);
  });

  it('isFavorite devuelve false para perfiles nunca agregados', async () => {
    const { isFavorite } = await renderHookResult(() => useFavorites());
    expect(isFavorite('profile-99')).toBe(false);
  });

  it('persiste en localStorage al alternar', async () => {
    const { toggleFavorite } = await renderHookResult(() => useFavorites());
    act(() => {
      toggleFavorite('profile-3');
    });
    const raw = window.localStorage.getItem(STORAGE_KEY);
    expect(JSON.parse(raw ?? '[]')).toEqual(['profile-3']);
  });
});
