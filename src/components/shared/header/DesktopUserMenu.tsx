"use client";

import { ChevronDown, LogOut, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import toast from "react-hot-toast";

import { buttonVariants } from "@/components/ui/button";
import { AUTH_CHANGED_EVENT, notifyAuthChanged } from "@/lib/auth-events";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import { cn } from "@/lib/utils";
import { decodeJwtUser, type NavbarUser } from "./nav-items";
import ThemeToggle from "./ThemeToggle";

type Props = {
  user: NavbarUser | null;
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

export default function DesktopUserMenu({ user: serverUser }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session } = authClient.useSession();
  const sessionUser = session?.user;

  const [user, setUser] = useState<NavbarUser | null>(serverUser);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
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

  const prevPathname = useRef(pathname);
  useEffect(() => {
    if (prevPathname.current !== pathname) {
      prevPathname.current = pathname;
      setProfileMenuOpen(false);
      syncFromToken(serverUser);
    }
  }, [pathname, serverUser, syncFromToken]);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authClient.signOut();
      setProfileMenuOpen(false);
      setUser(null);
      notifyAuthChanged();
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
                referrerPolicy="no-referrer"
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
