"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Search, HeartHandshake, ChevronRight } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { CategoryTile } from "@/components/CategoryTile";
import { LanguageSelect } from "@/components/LanguagePicker";

export default function HomePage() {
  const t = useTranslations("home");
  const tApp = useTranslations("app");
  const router = useRouter();
  const [query, setQuery] = useState("");

  return (
    <div>
      <header className="mb-5 flex items-center justify-between gap-3">
        <p className="text-2xl font-black tracking-tight text-brand-700">{tApp("name")}</p>
        <LanguageSelect />
      </header>

      <h1 className="page-title">{t("greeting")}</h1>
      <p className="mt-2 text-lg text-gray-600">{t("subtitle")}</p>

      <form
        role="search"
        className="relative mt-5"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        }}
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={24} aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
          className="input min-h-[60px] rounded-full pl-12 shadow-sm"
        />
      </form>

      <h2 className="mb-3 mt-7 text-xl font-bold">{t("pickCategory")}</h2>
      <div className="grid grid-cols-2 gap-3">
        {CATEGORIES.map((c) => (
          <CategoryTile key={c.slug} category={c} />
        ))}
      </div>

      <Link href="/volunteer" className="card mt-6 flex items-center gap-4 border-2 border-brand-100 bg-brand-50">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-700">
          <HeartHandshake size={28} aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block text-lg font-bold">{t("volunteerTitle")}</span>
          <span className="block text-base text-gray-600">{t("volunteerBody")}</span>
        </span>
        <ChevronRight className="text-brand-700" aria-hidden />
      </Link>
    </div>
  );
}
