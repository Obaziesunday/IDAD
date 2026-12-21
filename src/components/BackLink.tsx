"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function BackLink({ href = "/", label }: { href?: string; label: string }) {
  return (
    <Link href={href} className="-ml-2 mb-4 inline-flex min-h-[48px] items-center gap-2 rounded-full px-2 text-base font-semibold text-gray-600 hover:text-ink">
      <ArrowLeft size={22} aria-hidden />
      {label}
    </Link>
  );
}
