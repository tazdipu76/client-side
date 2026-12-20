import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { BookMarked } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import MyBorrowsClient, { BorrowRecord } from "@/components/books/MyBorrowsClient";
import { getTokenFromServer } from "@/lib/getTokenFromServer";

export const metadata: Metadata = {
  title: "BookNook | My Borrows",
};

export default async function MyBorrowsPage() {
  // ১. সার্ভারে Better Auth সেশন চেক করা হচ্ছে
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userEmail = session?.user?.email || "";
  let initialBorrows: BorrowRecord[] = [];
  let error = "";

  // ২. লগইন করা থাকলে getTokenFromServer দিয়ে টোকেন নিয়ে GET /borrows কল করা হচ্ছে
  if (userEmail) {
    try {
      const token = await getTokenFromServer();

      if (!token) {
        throw new Error("Unauthorized: Could not verify your session token.");
      }

      const res = await fetch(
        `${API_BASE_URL}/borrows?email=${encodeURIComponent(userEmail)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store", // সবসময় ফ্রেশ ডেটা দেখানোর জন্য
        },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to load borrowed books.");
      }

      initialBorrows = Array.isArray(data) ? data : [];
    } catch (err) {
      error =
        err instanceof Error ? err.message : "Could not fetch your borrows.";
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            ACTIVE READING SHELF
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            My Borrows
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            View books you currently have borrowed and return them when
            you&apos;re done reading.
          </p>
        </div>

        <Link
          href="/books"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "w-fit rounded-full px-5 font-semibold",
          )}
        >
          Browse More Books
        </Link>
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-8 text-center">
          <p className="text-sm font-semibold text-destructive">{error}</p>
        </div>
      ) : !userEmail ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8 text-center">
          <BookMarked className="h-9 w-9 text-muted-foreground" />
          <h2 className="text-lg font-bold text-foreground">
            Please log in to view your borrowed books
          </h2>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "default" }),
              "mt-2 rounded-full px-6 font-semibold",
            )}
          >
            Go to Login
          </Link>
        </div>
      ) : (
        /* Client Component-কে ডেটা পাস করে দেওয়া হলো */
        <MyBorrowsClient initialBorrows={initialBorrows} />
      )}
    </section>
  );
}