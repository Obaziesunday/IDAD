// =====================================================================
// LANGUAGES
// =====================================================================
// To add a new language:
//   1. Copy src/messages/en.json to src/messages/<code>.json and translate it.
//   2. Add ONE line to the LANGUAGES list below.
//   3. Add ONE line to the MESSAGES list below.
// Any text you have not translated yet will show in English automatically.
// =====================================================================

import en from "@/messages/en.json";
import pg from "@/messages/pg.json";
import yo from "@/messages/yo.json";
import ig from "@/messages/ig.json";
import ha from "@/messages/ha.json";
import fr from "@/messages/fr.json";

export type Language = {
  code: string; // short code saved in the database
  nativeName: string; // how the language calls itself
  englishName: string; // name in English, shown under it
  speechCode: string; // used for read aloud and voice search
};

export const LANGUAGES: Language[] = [
  { code: "en", nativeName: "English", englishName: "English", speechCode: "en-GB" },
  { code: "pg", nativeName: "Naijá (Pidgin)", englishName: "Nigerian Pidgin", speechCode: "en-NG" },
  { code: "yo", nativeName: "Yorùbá", englishName: "Yoruba", speechCode: "yo-NG" },
  { code: "ig", nativeName: "Igbo", englishName: "Igbo", speechCode: "ig-NG" },
  { code: "ha", nativeName: "Hausa", englishName: "Hausa", speechCode: "ha-NG" },
  { code: "fr", nativeName: "Français", englishName: "French", speechCode: "fr-FR" },
];

type Messages = Record<string, any>;

const MESSAGES: Record<string, Messages> = { en, pg, yo, ig, ha, fr };

export const DEFAULT_LOCALE = "en";
export const LOCALE_STORAGE_KEY = "askdad_locale";
export const LOCALE_COOKIE = "askdad_locale";

export function isSupportedLocale(code: unknown): code is string {
  return typeof code === "string" && LANGUAGES.some((l) => l.code === code);
}

export function getLanguage(code: string): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

function isPlainObject(v: unknown): v is Messages {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

// Start from English, then lay the chosen language on top.
// Missing words fall back to English instead of breaking the app.
function mergeOver(base: Messages, over: Messages): Messages {
  const out: Messages = { ...base };
  for (const [key, value] of Object.entries(over)) {
    if (key === "_meta") continue;
    out[key] = isPlainObject(value) && isPlainObject(base[key]) ? mergeOver(base[key], value) : value;
  }
  return out;
}

const cache: Record<string, Messages> = {};

export function getMessages(locale: string): Messages {
  if (!cache[locale]) {
    cache[locale] = locale === DEFAULT_LOCALE ? en : mergeOver(en, MESSAGES[locale] ?? {});
  }
  return cache[locale];
}
