"use client";

import { BookMarked, Calendar, Loader2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient, authFetch, syncJwtToken } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface BorrowRecord {
  _id: string;
  bookId: string;
  bookTitle: string;
  bookImage?: string;
  userEmail: string;
  borrowDate: string;
  returnDate: string;
}

function MyBorrowsContent() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const userEmail = user?.email || "";

  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [returningId, setReturningId] = useState<string | null>(null);

  useEffect(() => {
    document.title = "BookNook | My Borrows";
  }, []);

  const fetchBorrows = useCallback(async () => {
    if (!userEmail) return;

    try {
      setLoading(true);
      setError("");

      await syncJwtToken({
        email: userEmail,
        name: user?.name || "Reader",
      });

      const res = await authFetch(
        `/borrows?email=${encodeURIComponent(userEmail)}`,
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to load borrowed books.");
      }

      setBorrows(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not fetch your borrows.",
      );
    } finally {
      setLoading(false);
    }
  }, [userEmail, user?.name]);

  useEffect(() => {
    fetchBorrows();
  }, [fetchBorrows]);

  const handleReturnBook = async (record: BorrowRecord) => {
    try {
      setReturningId(record._id);

      if (userEmail) {
        await syncJwtToken({ email: userEmail, name: user?.name || "Reader" });
      }

      const res = await authFetch(`/borrows/${record._id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to return book.");
      }

      setBorrows((prev) => prev.filter((item) => item._id !== record._id));
      toast.success(`Returned "${record.bookTitle}" successfully!`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not return this book.",
      );
    } finally {
      setReturningId(null);
    }
  };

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

      {loading ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            Loading your borrowed books...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-8 text-center">
          <p className="text-sm font-semibold text-destructive">{error}</p>
        </div>
      ) : borrows.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8 text-center">
          <BookMarked className="h-9 w-9 text-muted-foreground" />
          <h2 className="text-lg font-bold text-foreground">
            No borrowed books right now
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            Explore the catalog and borrow a book to see it listed here.
          </p>
          <Link
            href="/books"
            className={cn(
              buttonVariants({ variant: "default" }),
              "mt-2 rounded-full px-6 font-semibold",
            )}
          >
            Explore All Books
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {borrows.map((item) => {
            const isReturning = returningId === item._id;

            return (
              <article
                key={item._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-2xs sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  {item.bookImage ? (
                    <img
                      src={item.bookImage}
                      alt={item.bookTitle}
                      className="h-20 w-16 shrink-0 rounded-xl border object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl border bg-muted text-primary">
                      <BookMarked className="h-6 w-6" />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Link
                      href={`/books/${item.bookId}`}
                      className="line-clamp-1 text-base font-bold text-foreground hover:text-primary"
                    >
                      {item.bookTitle}
                    </Link>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-primary" />
                        <span>Borrowed: {item.borrowDate}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-foreground">
                        <span>Return by: {item.returnDate}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="default"
                  disabled={isReturning}
                  onClick={() => handleReturnBook(item)}
                  className="w-full shrink-0 gap-2 rounded-full px-5 font-semibold sm:w-auto"
                >
                  {isReturning ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Returning...</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw className="h-4 w-4" />
                      <span>Return Book</span>
                    </>
                  )}
                </Button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function MyBorrowsPage() {
  return (
    <ProtectedRoute>
      <MyBorrowsContent />
    </ProtectedRoute>
  );
}