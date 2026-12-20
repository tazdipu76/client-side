"use client";

import { LogOut, Menu, User, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import toast from "react-hot-toast";

import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import { cn } from "@/lib/utils";

import NavLinks from "./NavLinks";
import { decodeJwtUser, type NavbarUser } from "./nav-items";
import ThemeToggle from "./ThemeToggle";

type NavLink = {
  label: string;
  href: string;
};

type Props = {
  user: NavbarUser | null;
  links: NavLink[];
};

export default function MobileNavMenu({ user: serverUser, links }: Props) {
  const router = useRouter();

  // Server-rendered user first (no flash/mismatch), then refreshed from
  // the Better Auth JWT minted on the client via getTokenFromClient.
  const [user, setUser] = useState<NavbarUser | null>(serverUser);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getTokenFromClient().then((token) => {
      if (cancelled) return;
      setUser(decodeJwtUser(token));
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const closeMenu = () => {
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await authClient.signOut();
      setUser(null);

      closeMenu();

      toast.success("Logged out successfully.");

      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Mobile Controls */}
      <div className="flex items-center gap-2">
        <ThemeToggle />

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
          className="h-9 w-9 rounded-full"
        >
          {mobileMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="absolute left-4 right-4 top-full mt-3 rounded-2xl border bg-card p-4 shadow-lg md:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            <NavLinks links={links} onNavigate={closeMenu} variant="mobile" />
          </nav>

          <div className="mt-3 border-t pt-3">
            {user ? (
              <div className="flex flex-col gap-2">
                {/* User Information */}
                <div className="flex items-center gap-3 px-2 py-1">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "User avatar"}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                      {(user.name || user.email || "U").charAt(0).toUpperCase()}
                    </span>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {user.name || "Reader"}
                    </p>

                    {user.email && (
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>

                <Link
                  href="/profile"
                  onClick={closeMenu}
                  className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium hover:bg-muted"
                >
                  <User className="h-4 w-4" />
                  Profile
                </Link>

                <Button
                  type="button"
                  variant="destructive"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="w-full justify-start rounded-xl"
                >
                  <LogOut className="mr-2 h-4 w-4" />

                  {loggingOut ? "Logging out..." : "Logout"}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "rounded-full",
                  )}
                >
                  Login
                </Link>

                <Link
                  href="/signup"
                  onClick={closeMenu}
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "rounded-full",
                  )}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
