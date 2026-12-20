"use client";

import { ChevronDown, LogOut, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import toast from "react-hot-toast";

import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import { cn } from "@/lib/utils";
import { decodeJwtUser, type NavbarUser } from "./nav-items";
import ThemeToggle from "./ThemeToggle";

type Props = {
  user: NavbarUser | null;
};

export default function DesktopUserMenu({ user: serverUser }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  // Server-rendered user first (no flash/mismatch), then refreshed from
  // the Better Auth JWT minted on the client via getTokenFromClient.
  const [user, setUser] = useState<NavbarUser | null>(serverUser);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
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

  const prevPathname = useRef(pathname);
  useEffect(() => {
    if (prevPathname.current !== pathname) {
      prevPathname.current = pathname;
      setProfileMenuOpen(false);
    }
  }, [pathname]);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authClient.signOut();
      setProfileMenuOpen(false);
      setUser(null);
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
      <ThemeToggle />

      {user ? (
        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            aria-expanded={profileMenuOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-full border bg-secondary/70 py-1 pr-2.5 pl-1 text-sm font-medium text-foreground transition hover:bg-secondary"
          >
            {user.image ? (
              <img
                src={user.image}
                alt={user.name || "User avatar"}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {(user.name || user.email || "U").charAt(0).toUpperCase()}
              </span>
            )}
            <ChevronDown
              className={`h-4 w-4 text-muted-foreground transition-transform ${
                profileMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 rounded-2xl border bg-popover p-2 text-popover-foreground shadow-lg"
            >
              <div className="border-b px-3 py-2">
                <p className="truncate text-sm font-semibold">
                  {user.name || "Reader"}
                </p>
                {user.email && (
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                )}
              </div>

              <div className="mt-1 flex flex-col gap-1">
                <Link
                  href="/profile"
                  role="menuitem"
                  onClick={() => setProfileMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <User className="h-4 w-4" />
                  <span>Profile</span>
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{loggingOut ? "Logging out..." : "Logout"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "rounded-full px-4",
            )}
          >
            Login
          </Link>
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ variant: "default" }),
              "rounded-full px-4",
            )}
          >
            SignUp
          </Link>
        </div>
      )}
    </>
  );
}
