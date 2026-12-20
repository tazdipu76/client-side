import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { BookOpen, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { MyBook } from "@/components/books/EditBookModal";
import MyBooksClient from "@/components/books/MyBooksClient";

export const metadata: Metadata = {
  title: "BookNook | My Books",
};

export default async function MyBooksPage() {
  // ১. সার্ভারে Better Auth সেশন চেক করা হচ্ছে
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userEmail = session?.user?.email || "";
  let initialBooks: MyBook[] = [];
  let error = "";

  // ২. লগইন করা থাকলে সার্ভারেই ইউজারের বইগুলো ফেচ করা হচ্ছে
  if (userEmail) {
    try {
      const res = await fetch(
        `${API_BASE_URL}/books?email=${encodeURIComponent(userEmail)}`,
        {
          cache: "no-store", // সবসময় ফ্রেশ ডেটা দেখানোর জন্য
        },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to load your books.");
      }

      initialBooks = Array.isArray(data) ? data : [];
    } catch (err) {
      error =
        err instanceof Error ? err.message : "Could not fetch your books.";
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            MY CONTRIBUTIONS
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            My Books
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage books you have added to BookNook, update copy counts, or
            remove entries.
          </p>
        </div>

        <Link
          href="/add-book"
          className={cn(
            buttonVariants({ variant: "default" }),
            "w-fit gap-2 rounded-full px-5 font-semibold",
          )}
        >
          <Plus className="h-4 w-4" />
          <span>Add New Book</span>
        </Link>
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-8 text-center">
          <p className="text-sm font-semibold text-destructive">{error}</p>
        </div>
      ) : !userEmail ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8 text-center">
          <BookOpen className="h-9 w-9 text-muted-foreground" />
          <h2 className="text-lg font-bold text-foreground">
            Please log in to view your books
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
        <MyBooksClient initialBooks={initialBooks} />
      )}
    </section>
  );
}