// Local-first Lernfortschritt (localStorage). Siehe docs/adr/ADR-001.
// Synchron, dependency-frei; React-Anbindung via useSyncExternalStore (store.ts -> useStore).
import { useSyncExternalStore } from "react";

export interface Lernstand {
  richtig: number;
  falsch: number;
  zuletzt: number | null; // timestamp
  markiert: boolean;
  notiz: string;
}

export interface SimErgebnis {
  datum: number;
  gesamtRichtig: number;
  prozent: number;
  bestanden: boolean;
  proGebiet: { themengebiet: string; richtig: number; gesamt: number; bestanden: boolean }[];
}

interface Persisted {
  fortschritt: Record<string, Lernstand>;
  simulationen: SimErgebnis[];
}

const KEY = "hf_state_v1";

function leer(): Persisted {
  return { fortschritt: {}, simulationen: [] };
}

function read(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return leer();
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    return { fortschritt: parsed.fortschritt ?? {}, simulationen: parsed.simulationen ?? [] };
  } catch {
    return leer();
  }
}

let cache: Persisted = read();
const listeners = new Set<() => void>();

function commit(next: Persisted) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch (err) {
    console.error("[store] persist failed", err);
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export const DEFAULT_STAND: Lernstand = {
  richtig: 0,
  falsch: 0,
  zuletzt: null,
  markiert: false,
  notiz: "",
};

export function getStand(id: string): Lernstand {
  return cache.fortschritt[id] ?? DEFAULT_STAND;
}

function patch(id: string, fn: (s: Lernstand) => Lernstand) {
  const cur = cache.fortschritt[id] ?? DEFAULT_STAND;
  commit({
    ...cache,
    fortschritt: { ...cache.fortschritt, [id]: fn(cur) },
  });
}

export function recordAntwort(id: string, korrekt: boolean) {
  patch(id, (s) => ({
    ...s,
    richtig: s.richtig + (korrekt ? 1 : 0),
    falsch: s.falsch + (korrekt ? 0 : 1),
    zuletzt: Date.now(),
  }));
}

export function toggleMarkiert(id: string) {
  patch(id, (s) => ({ ...s, markiert: !s.markiert }));
}

export function setNotiz(id: string, notiz: string) {
  patch(id, (s) => ({ ...s, notiz }));
}

export function addSimulation(sim: SimErgebnis) {
  commit({ ...cache, simulationen: [sim, ...cache.simulationen].slice(0, 50) });
}

export function exportJson(): string {
  return JSON.stringify(cache, null, 2);
}

export function importJson(raw: string): boolean {
  try {
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    commit({ fortschritt: parsed.fortschritt ?? {}, simulationen: parsed.simulationen ?? [] });
    return true;
  } catch (err) {
    console.error("[store] import failed", err);
    return false;
  }
}

export function resetAll() {
  commit(leer());
}

// ---- React-Anbindung -------------------------------------------------------
export function useStore<T>(selector: (s: Persisted) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(cache),
    () => selector(cache),
  );
}

export function getSnapshot(): Persisted {
  return cache;
}
