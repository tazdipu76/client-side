"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = {
  label: string;
  href: string;
};

type NavLinksProps = {
  links: NavLink[];
  onNavigate?: () => void;
  variant?: "desktop" | "mobile";
};

export default function NavLinks({
  links,
  onNavigate,
  variant = "desktop",
}: NavLinksProps) {
  const pathname = usePathname();

  const isActiveLink = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {links.map((link) => {
        const active = isActiveLink(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`text-sm font-medium transition-colors ${
              variant === "mobile"
                ? "rounded-xl px-3.5 py-2 text-left"
                : "rounded-full px-3.5 py-1.5"
            } ${
              active
                ? "bg-primary/12 text-primary font-semibold"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}
