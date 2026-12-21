"use client";

// Saves onboarding answers on the phone, so guests do not lose them.
// When the person logs in, these get copied to their account.

import { EMPTY_HOME, type HomeDetails, type Level } from "./types";

const KEY = "askdad_setup";

export type LocalSetup = {
  level: Level | null;
  home: HomeDetails;
  needsSync: boolean; // true = not copied to the account yet
};

export function readLocalSetup(): LocalSetup {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { level: parsed.level ?? null, home: { ...EMPTY_HOME, ...parsed.home }, needsSync: !!parsed.needsSync };
    }
  } catch {
    // ignore broken data
  }
  return { level: null, home: { ...EMPTY_HOME }, needsSync: false };
}

export function writeLocalSetup(setup: LocalSetup) {
  try {
    localStorage.setItem(KEY, JSON.stringify(setup));
  } catch {
    // storage full or blocked: not a big deal
  }
}

export function hasAnyHomeDetail(home: HomeDetails): boolean {
  return Object.values(home).some((v) => v !== null && v !== "");
}
