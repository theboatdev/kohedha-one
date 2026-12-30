import { useSyncExternalStore } from 'react';

// Answers live in sessionStorage, so they survive Back and "Change my answers".
const KEY = 'k1-answers';

export const EMPTY = {
  kind: '',
  area: '',
  date: '',
  size: '',
  gates: '',
  seller: '',
  presales: '',
  name: '',
  phone: '',
};
export type Answers = typeof EMPTY;

let current: Answers | undefined;
const listeners = new Set<() => void>();

function read(): Answers {
  if (!current) {
    try {
      current = { ...EMPTY, ...JSON.parse(sessionStorage.getItem(KEY) ?? '{}') };
    } catch {
      current = EMPTY;
    }
  }
  return current!;
}

export function setAnswer(key: keyof Answers, value: string) {
  current = { ...read(), [key]: value };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage is blocked. The answers stay in memory.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useAnswers = () => useSyncExternalStore(subscribe, read, () => EMPTY);
