"use client";

import { BookOpen, Loader2, Search, UserPen } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Book {
  _id: string;
  title: string;
  author: string;
  category: string;
  image: string;
  description?: string;
  totalCopies?: number;
  availableCopies?: number;
  addedDate?: string;
}

const CATEGORIES = ["All", "Fiction", "Science", "History", "Kids", "Others"];

export default function AllBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "BookNook | All Books";
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();
        if (selectedCategory !== "All") {
          params.set("category", selectedCategory);
        }
        if (search.trim()) {
          params.set("search", search.trim());
        }

        const queryString = params.toString();
        const url = `${API_BASE_URL}/books${queryString ? `?${queryString}` : ""}`;

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          throw new Error("Failed to load books.");
        }

        const data = await res.json();
        setBooks(Array.isArray(data) ? data : []);
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setError("Could not fetch books from the library server.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [search, selectedCategory]);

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

      {/* Search & Category Filter */}
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or author..."
            aria-label="Search books by title or author"
            className="h-10 w-full rounded-full border bg-background pr-4 pl-10 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                )}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* States */}
      {loading ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            Loading books...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-8 text-center">
          <p className="text-sm font-semibold text-destructive">{error}</p>
        </div>
      ) : books.length === 0 ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 rounded-2xl border bg-card p-8 text-center">
          <BookOpen className="h-8 w-8 text-muted-foreground" />
          <h2 className="text-lg font-bold text-foreground">No books found</h2>
          <p className="max-w-md text-sm text-muted-foreground">
            Try clearing your search filter or choosing a different category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => {
            const copies =
              typeof book.availableCopies === "number"
                ? book.availableCopies
                : (book.totalCopies ?? 0);
            const isOutOfStock = copies <= 0;

            return (
              <article
                key={book._id}
                className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                    <img
                      src={book.image}
                      alt={book.title}
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground shadow-2xs backdrop-blur-xs">
                      {book.category}
                    </span>
                    <span
                      className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-2xs ${
                        isOutOfStock
                          ? "bg-destructive text-destructive-foreground"
                          : "bg-primary text-primary-foreground"
                      }`}
                    >
                      {isOutOfStock ? "Not Available" : `${copies} Available`}
                    </span>
                  </div>

                  <div className="p-5">
                    <h2 className="line-clamp-1 text-lg font-bold tracking-tight text-foreground">
                      {book.title}
                    </h2>
                    <div className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <UserPen className="h-4 w-4 shrink-0 text-primary" />
                      <span className="line-clamp-1">{book.author}</span>
                    </div>
                    {book.description && (
                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {book.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 pt-1 pb-5">
                  <Link
                    href={`/books/${book._id}`}
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "w-full rounded-full font-semibold",
                    )}
                  >
                    <span>View Details</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
