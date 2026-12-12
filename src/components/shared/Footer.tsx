"use client";

import { BookOpen, Globe, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { FaGithub, FaXTwitter } from "react-icons/fa6";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-secondary text-secondary-foreground">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 md:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Short Tagline */}
          <div className="space-y-4 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-foreground"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
                <BookOpen className="h-5 w-5" />
              </span>
              <span>
                Book<span className="text-primary">Nook</span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              A calm, community-first online library where readers add books,
              borrow copies effortlessly, and return them when done.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="BookNook on X"
                className="flex h-9 w-9 items-center justify-center rounded-full border bg-card text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <FaXTwitter className="h-4 w-4" />
              </a>

              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="BookNook on GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-full border bg-card text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <FaGithub className="h-4 w-4" />
              </a>

              <Link
                href="/books"
                aria-label="Browse BookNook Catalog"
                className="flex h-9 w-9 items-center justify-center rounded-full border bg-card text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Globe className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Library Links */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-sm font-bold tracking-wide text-foreground uppercase">
              Library
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="transition-colors hover:text-primary">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/books"
                  className="transition-colors hover:text-primary"
                >
                  All Books
                </Link>
              </li>
              <li>
                <Link
                  href="/add-book"
                  className="transition-colors hover:text-primary"
                >
                  Add Book
                </Link>
              </li>
            </ul>
          </div>

          {/* Member Space */}
          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-sm font-bold tracking-wide text-foreground uppercase">
              Member Space
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/my-books"
                  className="transition-colors hover:text-primary"
                >
                  My Books
                </Link>
              </li>
              <li>
                <Link
                  href="/my-borrows"
                  className="transition-colors hover:text-primary"
                >
                  My Borrows
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-primary"
                >
                  Login / Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-sm font-bold tracking-wide text-foreground uppercase">
              Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>42 Reading Lane, Dhaka, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <span>hello@booknook.app</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <span>+880 1700-000000</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {currentYear} BookNook. All rights reserved.</p>
          <p>Add a book, borrow a book, return a book.</p>
        </div>
      </div>
    </footer>
  );
}
