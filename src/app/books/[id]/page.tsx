
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CopyCheck,
  UserPen,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { getCurrentUser } from "@/lib/actions/auth-actions";
import { getTokenFromServer } from "@/lib/getTokenFromServer";
import { cn } from "@/lib/utils";
import BorrowBookSection from "@/components/books/BorrowBookSection";

export interface BookDetail {
  _id: string;
  title: string;
  author: string;
  category: string;
  image: string;
  description?: string;
  totalCopies?: number;
  availableCopies?: number;
  addedByName?: string;
  addedByEmail?: string;
  addedDate?: string;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

// GET SINGLE BOOK WITH JWT AUTHENTICATION
async function getBookById(
  id: string,
): Promise<{ book: BookDetail | null; error: string }> {
  try {
    const token = await getTokenFromServer();

    if (!token) {
      return {
        book: null,
        error: "Unauthorized. Please log in to view book details.",
      };
    }

    const res = await fetch(`${API_BASE_URL}/books/${id}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok) {
      return {
        book: null,
        error: data?.message || "Failed to load book details.",
      };
    }

    return {
      book: data,
      error: "",
    };
  } catch (error) {
    console.error("getBookById error:", error);

    return {
      book: null,
      error: "Could not fetch book details.",
    };
  }
}

// PAGE METADATA
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { book } = await getBookById(id);

  return {
    title: `BookNook | ${book?.title || "Book Details"}`,
  };
}

// BOOK DETAILS PAGE
export default async function BookDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;

  const [{ book, error }, currentUser] = await Promise.all([
    getBookById(id),
    getCurrentUser(),
  ]);

  const availableCount =
    typeof book?.availableCopies === "number"
      ? book.availableCopies
      : (book?.totalCopies ?? 0);

  const totalCount = book?.totalCopies ?? availableCount;

  const isAvailable = availableCount > 0;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-14">
      {/* Back Button */}
      <div className="mb-6">
        <Link
          href="/books"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "gap-2 rounded-full px-3 text-muted-foreground hover:text-foreground",
          )}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Books</span>
        </Link>
      </div>

      {/* Error State */}
      {error || !book ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-8 text-center">
          <h1 className="text-xl font-bold text-destructive">
            {error || "Book not found."}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            The book may have been removed or the link is invalid.
          </p>

          <Link
            href="/books"
            className={cn(
              buttonVariants({ variant: "default" }),
              "mt-5 rounded-full px-6",
            )}
          >
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 rounded-2xl border bg-card p-6 text-card-foreground shadow-2xs lg:grid-cols-12 lg:p-8">

          {/* Book Cover */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border bg-muted">
              <img
                src={book.image}
                alt={book.title}
                className="h-full w-full object-cover object-center"
              />

              <span className="absolute top-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground shadow-2xs backdrop-blur-xs">
                {book.category}
              </span>
            </div>
          </div>

          {/* Book Information */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="space-y-5">

              {/* Availability & Added Date */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isAvailable
                      ? "bg-primary/15 text-primary"
                      : "bg-destructive/15 text-destructive"
                  }`}
                >
                  {isAvailable
                    ? `${availableCount} of ${totalCount} Copies Available`
                    : "Currently Not Available"}
                </span>

                {book.addedDate && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5 text-primary" />
                    <span>Added {book.addedDate}</span>
                  </span>
                )}
              </div>

              {/* Title & Author */}
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
                  {book.title}
                </h1>

                <div className="mt-2.5 flex items-center gap-2 text-base text-muted-foreground">
                  <UserPen className="h-4 w-4 text-primary" />
                  <span>by {book.author}</span>
                </div>
              </div>

              {/* Description */}
              <div className="rounded-xl border bg-muted/40 p-4">
                <h2 className="mb-1.5 flex items-center gap-2 text-xs font-bold tracking-wider text-foreground uppercase">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span>About This Book</span>
                </h2>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {book.description &&
                  book.description.trim().length > 0
                    ? book.description
                    : "No description has been provided for this book yet."}
                </p>
              </div>

              {/* Additional Information */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-xs text-muted-foreground">
                    Available Copies
                  </p>

                  <p className="mt-1 flex items-center gap-2 text-lg font-bold text-foreground">
                    <CopyCheck className="h-4 w-4 text-primary" />
                    <span>{availableCount}</span>
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-xs text-muted-foreground">
                    Added By
                  </p>

                  <p className="mt-1 truncate text-sm font-semibold text-foreground">
                    {book.addedByName || "BookNook Reader"}
                  </p>
                </div>
              </div>
            </div>

            {/* Borrow Book Section */}
            <BorrowBookSection
              bookId={book._id}
              bookTitle={book.title}
              initialAvailableCopies={availableCount}
              currentUser={
                currentUser
                  ? {
                      name: currentUser.name,
                      email: currentUser.email,
                    }
                  : null
              }
            />
          </div>
        </div>
      )}
    </section>
  );
}
