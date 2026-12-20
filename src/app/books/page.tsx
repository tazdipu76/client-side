import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { cn } from "@/lib/utils";
import AllBooksClient, { Book } from "@/components/books/AllBooksClient";

export const metadata: Metadata = {
  title: "BookNook | All Books",
};

export default async function AllBooksPage() {
  let initialBooks: Book[] = [];
  let initialError = "";

  try {
    const res = await fetch(`${API_BASE_URL}/books`, {
      cache: "no-store", // সবসময় লেটেস্ট বইগুলো দেখানোর জন্য
    });

    if (!res.ok) {
      throw new Error("Failed to load books.");
    }

    const data = await res.json();
    initialBooks = Array.isArray(data) ? data : [];
  } catch {
    initialError = "Could not fetch books from the library server.";
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            LIBRARY CATALOG
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            All Books
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Browse every book on BookNook, filter by category, or search by
            title and author.
          </p>
        </div>

        <Link
          href="/add-book"
          className={cn(
            buttonVariants({ variant: "default" }),
            "w-fit rounded-full px-5 font-semibold",
          )}
        >
          Add a Book
        </Link>
      </div>

      {/* Client Component for Search, Category Filter & Book Grid */}
      <AllBooksClient
        initialBooks={initialBooks}
        initialError={initialError}
      />
    </section>
  );
}













