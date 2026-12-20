"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookMarked, Calendar, Loader2, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import { Button, buttonVariants } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { cn } from "@/lib/utils";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

export interface BorrowRecord {
  _id: string;
  bookId: string;
  bookTitle: string;
  bookImage?: string;
  userEmail: string;
  borrowDate: string;
  returnDate: string;
}

interface MyBorrowsClientProps {
  initialBorrows: BorrowRecord[];
}

export default function MyBorrowsClient({
  initialBorrows,
}: MyBorrowsClientProps) {
  const router = useRouter();
  const [borrows, setBorrows] = useState<BorrowRecord[]>(initialBorrows);
  const [returningId, setReturningId] = useState<string | null>(null);

  // DELETE /borrows/:id (Protected by verifyJWT)
  const handleReturnBook = async (record: BorrowRecord) => {
    try {
      setReturningId(record._id);

      const token = await getTokenFromClient();
      if (!token) {
        throw new Error("Unauthorized: Please log in again.");
      }

      const res = await fetch(`${API_BASE_URL}/borrows/${record._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to return book.");
      }

      setBorrows((prev) =>
        prev.filter((item) => item._id !== (data?.id || record._id)),
      );
      toast.success(
        data?.message || `Returned "${record.bookTitle}" successfully!`,
      );
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not return this book.",
      );
    } finally {
      setReturningId(null);
    }
  };

  if (borrows.length === 0) {
    return (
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
    );
  }

  return (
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
  );
}