"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useMessages, useTranslations } from "next-intl";
import { Mic, Search, ChevronRight } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { getLanguage, getMessages } from "@/i18n/languages";
import { useApp } from "@/components/Providers";

type CatMessages = Record<string, { name: string; examples: string[] }>;

function normalise(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function SearchInner() {
  const t = useTranslations("search");
  const tc = useTranslations("categories");
  const { locale } = useApp();
  const messages = useMessages() as unknown as { categories: CatMessages };
  const params = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [listening, setListening] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);

  useEffect(() => {
    setCanSpeak(typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window));
  }, []);

  // Search in the chosen language AND in English (fallback).
  const results = useMemo(() => {
    const q = normalise(query);
    if (!q) return { cats: [], jobs: [] as { slug: string; title: string }[] };
    const english = getMessages("en").categories as CatMessages;
    const cats = CATEGORIES.filter((c) => {
      const words = [messages.categories[c.slug].name, english[c.slug].name, ...c.keywords];
      return words.some((w) => normalise(w).includes(q) || q.split(/\s+/).some((part) => part.length > 1 && normalise(w).includes(part)));
    });
    const jobs: { slug: string; title: string }[] = [];
    for (const c of CATEGORIES) {
      const local = messages.categories[c.slug].examples;
      local.forEach((title, i) => {
        const en = english[c.slug].examples[i] ?? "";
        if (normalise(title).includes(q) || normalise(en).includes(q)) jobs.push({ slug: c.slug, title });
      });
    }
    return { cats, jobs };
  }, [query, messages]);

  function startVoice() {
    const w = window as any;
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) return;
    const rec = new Rec();
    rec.lang = getLanguage(locale).speechCode;
    rec.interimResults = false;
    rec.onresult = (e: { results: { 0: { transcript: string } }[] }) => {
      const text = e.results[0][0].transcript;
      setQuery(text);
      router.replace(`/search?q=${encodeURIComponent(text)}`);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  }

  const hasQuery = query.trim().length > 0;
  const nothing = hasQuery && results.cats.length === 0 && results.jobs.length === 0;

  return (
    <div>
      <h1 className="page-title">{t("title")}</h1>

      <form
        role="search"
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          router.replace(`/search?q=${encodeURIComponent(query.trim())}`);
        }}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={24} aria-hidden />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            className="input min-h-[60px] rounded-full pl-12"
          />
        </div>
        {canSpeak && (
          <button
            type="button"
            onClick={startVoice}
            aria-label={t("voice")}
            className={`flex min-h-[60px] min-w-[60px] items-center justify-center rounded-full ${
              listening ? "animate-pulse bg-brand-600 text-white" : "bg-brand-50 text-brand-700"
            }`}
          >
            <Mic size={26} aria-hidden />
          </button>
        )}
      </form>
      <p className="mt-2 text-base text-gray-500">{listening ? t("listening") : t("hint")}</p>

      {nothing && <p className="card mt-6 text-lg">{t("noResults")}</p>}

      {results.jobs.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-xl font-bold">{t("jobsTitle")}</h2>
          <ul className="grid gap-2">
            {results.jobs.map((j) => (
              <li key={`${j.slug}-${j.title}`}>
                <Link href={`/category/${j.slug}`} className="flex min-h-[56px] items-center justify-between rounded-2xl border-2 border-gray-100 px-4 text-lg font-semibold">
                  <span>
                    {j.title}
                    <span className="block text-sm font-normal text-gray-500">{tc(`${j.slug}.name`)}</span>
                  </span>
                  <ChevronRight className="text-gray-400" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(results.cats.length > 0 || !hasQuery) && (
        <section className="mt-6">
          <h2 className="mb-3 text-xl font-bold">{t("categoriesTitle")}</h2>
          <ul className="grid gap-2">
            {(hasQuery ? results.cats : CATEGORIES).map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="flex min-h-[60px] items-center gap-3 rounded-2xl border-2 border-gray-100 px-3 text-lg font-semibold">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl border ${c.tile}`}>
                    <c.Icon size={22} aria-hidden />
                  </span>
                  <span className="flex-1">{tc(`${c.slug}.name`)}</span>
                  <ChevronRight className="text-gray-400" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchInner />
    </Suspense>
  );
}
