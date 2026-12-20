"use client";

import { LogOut, Menu, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import toast from "react-hot-toast";

import { Button, buttonVariants } from "@/components/ui/button";
import { AUTH_CHANGED_EVENT, notifyAuthChanged } from "@/lib/auth-events";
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

function mergeUserWithFallback(
  decoded: NavbarUser | null,
  prevUser: NavbarUser | null,
  serverUser: NavbarUser | null,
): NavbarUser | null {
  if (!decoded) {
    return serverUser;
  }

  return {
    ...decoded,
    image: decoded.image ?? prevUser?.image ?? serverUser?.image ?? null,
    name: decoded.name ?? prevUser?.name ?? serverUser?.name ?? null,
    email: decoded.email ?? prevUser?.email ?? serverUser?.email ?? null,
  };
}

export default function MobileNavMenu({ user: serverUser, links }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session } = authClient.useSession();
  const sessionUser = session?.user;

  const [user, setUser] = useState<NavbarUser | null>(serverUser);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const syncFromToken = useCallback(
    async (fallbackUser: NavbarUser | null) => {
      const token = await getTokenFromClient();
      const decoded = decodeJwtUser(token);

      setUser((prev) => {
        const merged = mergeUserWithFallback(decoded, prev, fallbackUser);
        if (!merged) return null;
        return {
          ...merged,
          image: sessionUser?.image ?? merged.image ?? null,
          name: sessionUser?.name ?? merged.name ?? null,
          email: sessionUser?.email ?? merged.email ?? null,
        };
      });
    },
    [sessionUser?.email, sessionUser?.image, sessionUser?.name],
  );

  useEffect(() => {
    setUser((prev) => {
      if (!serverUser) return prev;
      return {
        ...serverUser,
        image: serverUser.image ?? prev?.image ?? sessionUser?.image ?? null,
      };
    });
  }, [serverUser, sessionUser?.image]);

  useEffect(() => {
    if (!sessionUser) return;
    setUser((prev) => ({
      id: sessionUser.id ?? prev?.id ?? serverUser?.id ?? null,
      name: sessionUser.name ?? prev?.name ?? serverUser?.name ?? null,
      email: sessionUser.email ?? prev?.email ?? serverUser?.email ?? null,
      image: sessionUser.image ?? prev?.image ?? serverUser?.image ?? null,
    }));
  }, [
    serverUser?.email,
    serverUser?.id,
    serverUser?.image,
    serverUser?.name,
    sessionUser,
  ]);

  useEffect(() => {
    let cancelled = false;

    const handleSync = () => {
      getTokenFromClient().then((token) => {
        if (cancelled) return;
        const decoded = decodeJwtUser(token);
        setUser((prev) => {
          const merged = mergeUserWithFallback(decoded, prev, serverUser);
          if (!merged) return null;
          return {
            ...merged,
            image: sessionUser?.image ?? merged.image ?? null,
            name: sessionUser?.name ?? merged.name ?? null,
            email: sessionUser?.email ?? merged.email ?? null,
          };
        });
      });
    };

    handleSync();
    window.addEventListener(AUTH_CHANGED_EVENT, handleSync);

    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, handleSync);
    };
  }, [serverUser, sessionUser?.email, sessionUser?.image, sessionUser?.name]);

  useEffect(() => {
    syncFromToken(serverUser);
  }, [pathname, serverUser, syncFromToken]);

  const closeMenu = () => {
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await authClient.signOut();
      setUser(null);
      notifyAuthChanged();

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

      {mobileMenuOpen && (
        <div className="absolute left-4 right-4 top-full mt-3 rounded-2xl border bg-card p-4 shadow-lg md:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            <NavLinks links={links} onNavigate={closeMenu} variant="mobile" />
          </nav>

          <div className="mt-3 border-t pt-3">
            {user ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 px-2 py-1">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "User avatar"}
                      referrerPolicy="no-referrer"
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
