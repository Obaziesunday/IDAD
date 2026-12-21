"use client";

import { Check, Globe } from "lucide-react";
import { useTranslations } from "next-intl";
import { LANGUAGES } from "@/i18n/languages";
import { useApp } from "./Providers";

// Big list of languages. Tapping one changes the whole app straight away.
export function LanguageList() {
  const { locale, setLocale } = useApp();
  return (
    <ul className="grid gap-3" role="radiogroup">
      {LANGUAGES.map((lang) => {
        const selected = lang.code === locale;
        return (
          <li key={lang.code}>
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setLocale(lang.code)}
              className={`flex min-h-[60px] w-full items-center justify-between rounded-2xl border-2 px-5 text-left transition ${
                selected ? "border-brand-500 bg-brand-50" : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <span>
                <span className="block text-lg font-bold">{lang.nativeName}</span>
                {lang.nativeName !== lang.englishName && (
                  <span className="block text-sm text-gray-500">{lang.englishName}</span>
                )}
              </span>
              {selected && <Check className="text-brand-600" size={26} strokeWidth={3} aria-hidden />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// Small drop-down version, for page headers.
export function LanguageSelect({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useApp();
  const t = useTranslations("language");
  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">{t("choose")}</span>
      <Globe className="pointer-events-none absolute left-3 text-gray-500" size={20} aria-hidden />
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value)}
        className="min-h-[48px] appearance-none rounded-full border-2 border-gray-200 bg-white py-2 pl-10 pr-4 text-base font-semibold text-ink focus:border-brand-500 focus:outline-none"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.nativeName}
          </option>
        ))}
      </select>
    </label>
  );
}
