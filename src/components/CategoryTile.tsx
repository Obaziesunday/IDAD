"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { Category } from "@/lib/categories";

export function CategoryTile({ category }: { category: Category }) {
  const t = useTranslations("categories");
  const { Icon } = category;
  return (
    <Link
      href={`/category/${category.slug}`}
      className={`flex min-h-[132px] flex-col justify-between rounded-3xl border-2 p-4 transition active:scale-[0.97] ${category.tile}`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 shadow-sm">
        <Icon size={28} strokeWidth={2.2} aria-hidden />
      </span>
      <span className="text-lg font-bold leading-snug text-ink">{t(`${category.slug}.name`)}</span>
    </Link>
  );
}
