"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Home, Search, PhoneCall, User } from "lucide-react";

const ITEMS = [
  { href: "/", key: "home", Icon: Home },
  { href: "/search", key: "search", Icon: Search },
  { href: "/need-dad", key: "needDad", Icon: PhoneCall, highlight: true },
  { href: "/profile", key: "profile", Icon: User },
] as const;

export function BottomNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white/95 backdrop-blur"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto grid max-w-[480px] grid-cols-4">
        {ITEMS.map(({ href, key, Icon, ...rest }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          const highlight = "highlight" in rest && rest.highlight;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[64px] flex-col items-center justify-center gap-1 px-1 text-center text-xs font-semibold leading-tight ${
                  active ? "text-brand-700" : "text-gray-500"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    highlight ? "bg-brand-600 text-white" : active ? "bg-brand-100" : ""
                  }`}
                >
                  <Icon size={22} strokeWidth={2.4} aria-hidden />
                </span>
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
