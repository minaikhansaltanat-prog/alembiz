import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next.js 16: "middleware" is now called "proxy".
export default createMiddleware(routing);

export const config = {
  // everything except api, the CMS admin, Next internals and files with an extension
  matcher: "/((?!api|admin|trpc|_next|_vercel|.*\\..*).*)",
};
