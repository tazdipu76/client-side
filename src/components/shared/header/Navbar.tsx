import { BookOpen } from "lucide-react";
import Link from "next/link";

import { getTokenFromServer } from "@/lib/getTokenFromServer";
import DesktopUserMenu from "./DesktopUserMenu";
import MobileNavMenu from "./MobileNavMenu";
import NavLinks from "./NavLinks";
import { decodeJwtUser, getNavLinks } from "./nav-items";

export default async function Navbar() {
  // Mint a Better Auth JWT from the request session (server-only) and
  // read the signed-in user's display info from its claims.
  const token = await getTokenFromServer().catch(() => undefined);
  const user = decodeJwtUser(token);

  const navLinks = getNavLinks(user);

  return (
    <header className="sticky top-0 z-50 w-full px-4 py-3 md:px-8">
      <div className="relative mx-auto max-w-7xl rounded-2xl border bg-card/95 px-4 py-2.5 shadow-sm backdrop-blur-md md:rounded-full md:px-6">
        <div className="flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground md:text-xl"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
              <BookOpen className="h-5 w-5" />
            </span>

            <span>
              Book<span className="text-primary">Nook</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 md:flex"
          >
            <NavLinks links={navLinks} />
          </nav>

          {/* Desktop User Menu */}
          <div className="hidden items-center gap-2.5 md:flex">
            <DesktopUserMenu user={user} />
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden">
            <MobileNavMenu user={user} links={navLinks} />
          </div>
        </div>
      </div>
    </header>
  );
}
