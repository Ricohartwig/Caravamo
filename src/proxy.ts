import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isDemo, SUPABASE_KEY, SUPABASE_URL } from "@/lib/env";

/** Erneuert die Sitzung und schickt nicht angemeldete Besucher vom Kontobereich zum Login. */
export async function proxy(request: NextRequest) {
  if (isDemo) return NextResponse.next();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims && request.nextUrl.pathname.startsWith("/konto")) {
    const url = new URL("/anmelden", request.url);
    url.searchParams.set("weiter", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = { matcher: ["/konto/:path*", "/passwort-neu", "/api/media/:path*", "/api/stripe/:path*"] };
