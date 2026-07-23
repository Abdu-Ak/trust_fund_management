import createMiddleware from "next-intl/middleware";
import { defineRouting } from "next-intl/routing";

// next-intl REQUIRES middleware for locale detection on every request.
// Auth checking is handled server-side in layouts/pages via the Appwrite SDK,
// NOT here — middleware runs on Edge Runtime which has no full Appwrite SDK access.

export const routing = defineRouting({
  locales: ["en", "ml"],
  defaultLocale: "en",
});

export default createMiddleware(routing);

export const config = {
  // Match all pathnames except static files, api routes, and Next.js internals
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
