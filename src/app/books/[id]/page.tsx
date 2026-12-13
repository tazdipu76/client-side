"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CopyCheck,
  Loader2,
  UserPen,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import { Button, buttonVariants } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { authClient, authFetch, syncJwtToken } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface BookDetail {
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

function getDefaultReturnDate(): string {
  const date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return date.toISOString().split("T")[0];
}

function BookDetailsContent() {
  const params = useParams<{ id: string }>();
  const bookId = params?.id;

  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [book, setBook] = useState<BookDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [returnDate, setReturnDate] = useState(getDefaultReturnDate);
  const [borrowing, setBorrowing] = useState(false);
  const [modalError, setModalError] = useState("");

  const fetchBookDetail = useCallback(async () => {
    if (!bookId) return;
    try {
      setLoading(true);
      setError("");

      const res = await fetch(`${API_BASE_URL}/books/${bookId}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to load book details.");
      }

      setBook(data);
      document.title = `BookNook | ${data.title || "Book Details"}`;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not fetch book details.",
      );
      document.title = "BookNook | Book Details";
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    fetchBookDetail();
  }, [fetchBookDetail]);

  const availableCount =
    typeof book?.availableCopies === "number"
      ? book.availableCopies
      : (book?.totalCopies ?? 0);
  const totalCount = book?.totalCopies ?? availableCount;
  const isAvailable = availableCount > 0;

  const openBorrowModal = () => {
    if (!isAvailable) return;
    setModalError("");
    setReturnDate(getDefaultReturnDate());
    setIsModalOpen(true);
  };

  const handleConfirmBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book?._id) return;

    const email = user?.email || "";
    if (!email) {
      const msg = "Please log in with an email address to borrow a book.";
      setModalError(msg);
      toast.error(msg);
      return;
    }

    if (!returnDate) {
      const msg = "Please select a return date.";
      setModalError(msg);
      toast.error(msg);
      return;
    }

    try {
      setBorrowing(true);
      setModalError("");

      const syncedToken = await syncJwtToken({
        email,
        name: user?.name || "Reader",
      });

      if (!syncedToken) {
        throw new Error("Could not sync authentication token. Please try again.");
      }

      const res = await authFetch("/borrows", {
        method: "POST",
        body: JSON.stringify({
          bookId: book._id,
          userEmail: email,
          returnDate,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Could not borrow this book.");
      }

      setBook((prev) =>
        prev
          ? {
              ...prev,
              availableCopies:
                typeof prev.availableCopies === "number"
                  ? Math.max(0, prev.availableCopies - 1)
                  : Math.max(0, (prev.totalCopies ?? 1) - 1),
            }
          : prev,
      );

      setIsModalOpen(false);
      toast.success("Book borrowed successfully!");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to complete borrow.";
      setModalError(msg);
      toast.error(msg);
    } finally {
      setBorrowing(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-14">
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

      {loading ? (
        <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            Loading book details...
          </p>
        </div>
      ) : error || !book ? (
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

          {/* Book Info & Borrow Action */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="space-y-5">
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

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
                  {book.title}
                </h1>
                <div className="mt-2.5 flex items-center gap-2 text-base text-muted-foreground">
                  <UserPen className="h-4 w-4 text-primary" />
                  <span>by {book.author}</span>
                </div>
              </div>

              <div className="rounded-xl border bg-muted/40 p-4">
                <h2 className="mb-1.5 flex items-center gap-2 text-xs font-bold tracking-wider text-foreground uppercase">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span>About This Book</span>
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {book.description && book.description.trim().length > 0
                    ? book.description
                    : "No description has been provided for this book yet."}
                </p>
              </div>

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
                  <p className="text-xs text-muted-foreground">Added By</p>
                  <p className="mt-1 truncate text-sm font-semibold text-foreground">
                    {book.addedByName || "BookNook Reader"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t pt-6">
              <Button
                type="button"
                size="lg"
                disabled={!isAvailable}
                onClick={openBorrowModal}
                className="h-12 w-full rounded-full px-8 text-sm font-semibold sm:w-auto"
              >
                {isAvailable ? "Borrow Book" : "Out of Stock"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Borrow Modal */}
      {isModalOpen && book && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="borrow-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-2xs"
        >
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="borrow-modal-title"
                  className="text-xl font-bold text-foreground"
                >
                  Borrow Book
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Confirm your details and choose a return date.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmBorrow} className="mt-5 space-y-4">
              <div className="rounded-xl border bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">Book Title</p>
                <p className="text-sm font-semibold text-foreground">
                  {book.title}
                </p>
              </div>

              <div>
                <label
                  htmlFor="borrower-name"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Reader Name
                </label>
                <input
                  id="borrower-name"
                  type="text"
                  readOnly
                  value={user?.name || "Reader"}
                  className="w-full rounded-xl border bg-muted/60 px-3.5 py-2 text-sm text-muted-foreground outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="borrower-email"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Reader Email
                </label>
                <input
                  id="borrower-email"
                  type="email"
                  readOnly
                  value={user?.email || ""}
                  className="w-full rounded-xl border bg-muted/60 px-3.5 py-2 text-sm text-muted-foreground outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="return-date"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Return Date
                </label>
                <input
                  id="return-date"
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full rounded-xl border bg-background px-3.5 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {modalError && (
                <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2 text-xs font-medium text-destructive">
                  {modalError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={borrowing}
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-full px-5"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={borrowing}
                  className="rounded-full px-6 font-semibold"
                >
                  {borrowing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      <span>Borrowing...</span>
                    </>
                  ) : (
                    <span>Confirm Borrow</span>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default function BookDetailsPage() {
  return (
    <ProtectedRoute>
      <BookDetailsContent />
    </ProtectedRoute>
  );
}