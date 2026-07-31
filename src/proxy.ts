import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { NextRequest, NextResponse } from "next/server";

const handleIntl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Extract path and locale
  const segments = pathname.split("/").filter(Boolean);
  const localeInPath = routing.locales.includes(segments[0] as "en" | "ml") ? segments[0] : routing.defaultLocale;
  const pathWithoutLocale = routing.locales.includes(segments[0] as "en" | "ml")
    ? "/" + segments.slice(1).join("/")
    : pathname;

  const isPublicRoute =
    pathWithoutLocale === "/" ||
    pathWithoutLocale.startsWith("/login") ||
    pathWithoutLocale.startsWith("/forgot-password") ||
    pathWithoutLocale.startsWith("/reset-password");

  const sessionCookie = request.cookies.get("trust_fund_session")?.value;

  // 1. Unauthenticated user accessing private route -> Server redirect to /[locale]/login
  if (!isPublicRoute && !sessionCookie) {
    const loginUrl = new URL(`/${localeInPath}/login`, request.url);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Authenticated user visiting login -> Server redirect to /[locale]/dashboard
  if (pathWithoutLocale.startsWith("/login") && sessionCookie) {
    const dashboardUrl = new URL(`/${localeInPath}/dashboard`, request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return handleIntl(request);
}

export const config = {
  // Match all pathnames except static files, api routes, and Next.js internals
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
