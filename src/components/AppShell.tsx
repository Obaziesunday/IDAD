"use client";

import { usePathname } from "next/navigation";
import { BottomNav } from "./BottomNav";

// Pages where the bottom menu would get in the way
const NO_NAV = ["/onboarding", "/login", "/signup"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const showNav = !NO_NAV.some((p) => pathname.startsWith(p));

  return (
    <>
      <main className={`mx-auto min-h-dvh w-full max-w-[480px] bg-white px-5 pt-6 shadow-sm ${showNav ? "pb-28" : "pb-10"}`}>
        {children}
      </main>
      {showNav && <BottomNav />}
    </>
  );
}
