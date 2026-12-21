import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isSupportedLocale } from "@/i18n/languages";

// Google (and the email confirm link) send people back here after login.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const lang = searchParams.get("lang");
  let next = searchParams.get("next") ?? "/";
  // Only allow going to pages inside this app.
  if (!next.startsWith("/") || next.startsWith("//")) next = "/";

  if (code && isSupabaseConfigured) {
    const supabase = createSupabaseServer();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Brand new Google signups: keep the language they picked on the signup page.
      if (data.user && isSupportedLocale(lang)) {
        await supabase.from("profiles").update({ language: lang }).eq("id", data.user.id);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/login`);
}
