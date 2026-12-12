"use client";

import { ArrowRight, BookOpen, Loader2, Sparkles, UserPen } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { cn } from "@/lib/utils";

interface BookItem {
  _id: string;
  title: string;
  author: string;
  category: string;
  image: string;
  description?: string;
  totalCopies?: number;
  availableCopies?: number;
  createdAt?: string;
}

export default function NewArrivalsSection() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchLatestBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const baseUrl = API_BASE_URL || "http://localhost:8000";
        const response = await fetch(`${baseUrl}/books?limit=6&sort=newest`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch books (${response.status})`);
        }

        const data: unknown = await response.json();
        const bookList = Array.isArray(data) ? (data as BookItem[]) : [];

        // Display maximum 6 books
        setBooks(bookList.slice(0, 6));
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          console.error("New arrivals fetch error:", err);
          setError("Unable to load books. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchLatestBooks();
    return () => controller.abort();
  }, []);

  return (
    <section
      aria-labelledby="new-arrivals-heading"
      className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24"
    >
      {/* Section Header */}
      <div className="mb-10 flex flex-col items-start justify-between gap-4 md:mb-12 md:flex-row md:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-primary uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            FRESH PICKS
          </p>

          <h2
            id="new-arrivals-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl"
          >
            New Arrivals on BookNook
          </h2>
        </div>

        <p className="max-w-md text-sm text-muted-foreground md:text-right">
          Explore the newest books added to our shelves and pick your next read
          to borrow today.
        </p>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            Loading latest books...
          </p>
        </div>
      ) : error ? (
        /* Error State */
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8 text-center">
          <BookOpen className="h-10 w-10 text-destructive" />
          <h3 className="text-lg font-semibold">Something Went Wrong</h3>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      ) : books.length === 0 ? (
        /* Empty State */
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <BookOpen className="h-7 w-7 text-muted-foreground" />
          </div>

          <h3 className="text-lg font-semibold text-foreground">
            No Books Available Yet
          </h3>

          <p className="max-w-sm text-sm text-muted-foreground">
            Be the first reader to add a book to our library.
          </p>

          <Link
            href="/add-book"
            className={cn(
              buttonVariants({ variant: "default" }),
              "mt-2 rounded-full px-6",
            )}
          >
            Add Your First Book
          </Link>
        </div>
      ) : (
        /* Books Grid */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => {
            const copies = book.availableCopies ?? book.totalCopies;
            const isOutOfStock = typeof copies === "number" && copies <= 0;

            return (
              <article
                key={book._id}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Book Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  <img
                    src={book.image || "/placeholder.png"}
                    alt={book.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />

                  <span className="absolute top-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur-sm">
                    {book.category}
                  </span>

                  {typeof copies === "number" && (
                    <span
                      className={cn(
                        "absolute top-3 right-3 rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm",
                        isOutOfStock
                          ? "bg-destructive text-destructive-foreground"
                          : "bg-primary text-primary-foreground",
                      )}
                    >
                      {isOutOfStock ? "Out of Stock" : `${copies} Left`}
                    </span>
                  )}
                </div>

                {/* Book Information */}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-1 text-lg font-bold tracking-tight text-foreground">
                    {book.title}
                  </h3>

                  <div className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <UserPen className="h-4 w-4 shrink-0 text-primary" />
                    <span className="line-clamp-1">{book.author}</span>
                  </div>

                  {book.description && (
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {book.description}
                    </p>
                  )}

                  <div className="mt-auto pt-5">
                    <Link
                      href={`/books/${book._id}`}
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "w-full rounded-full font-semibold",
                      )}
                    >
                      View Details
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* See All Books */}
      <div className="mt-12 flex justify-center">
        <Link
          href="/books"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-12 rounded-full px-8 text-sm font-semibold md:text-base",
          )}
        >
          See All Books
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}