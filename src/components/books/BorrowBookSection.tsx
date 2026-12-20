"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

function getDefaultReturnDate(): string {
  const date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return date.toISOString().split("T")[0];
}

interface BorrowBookSectionProps {
  bookId: string;
  bookTitle: string;
  initialAvailableCopies: number;
}

export default function BorrowBookSection({
  bookId,
  bookTitle,
  initialAvailableCopies,
}: BorrowBookSectionProps) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [availableCount, setAvailableCount] = useState(initialAvailableCopies);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [returnDate, setReturnDate] = useState(getDefaultReturnDate);
  const [borrowing, setBorrowing] = useState(false);
  const [modalError, setModalError] = useState("");

  const isAvailable = availableCount > 0;

  const openBorrowModal = () => {
    if (!isAvailable) return;
    setModalError("");
    setReturnDate(getDefaultReturnDate());
    setIsModalOpen(true);
  };

  const handleConfirmBorrow = async (e: React.FormEvent) => {
    e.preventDefault();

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

      // Better Auth থেকে JWT টোকেন নেওয়া হচ্ছে
      const token = await getTokenFromClient();
      if (!token) {
        throw new Error("Unauthorized: Please log in again to borrow a book.");
      }

      // POST /borrows (Protected by verifyJWT)
      const res = await fetch(`${API_BASE_URL}/borrows`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookId,
          userEmail: email,
          returnDate,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Could not borrow this book.");
      }

      // লোকাল স্টেট কমানো এবং সার্ভার কম্পোনেন্ট রিফ্রেশ করে নতুন কাউন্ট দেখানো
      setAvailableCount((prev) => Math.max(0, prev - 1));
      setIsModalOpen(false);
      toast.success("Book borrowed successfully!");
      router.refresh();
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
    <>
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

      {/* Borrow Modal */}
      {isModalOpen && (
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
                disabled={borrowing}
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmBorrow} className="mt-5 space-y-4">
              <div className="rounded-xl border bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">Book Title</p>
                <p className="text-sm font-semibold text-foreground">
                  {bookTitle}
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
                  className="w-full cursor-not-allowed rounded-xl border bg-muted/60 px-3.5 py-2 text-sm text-muted-foreground outline-none"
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
                  className="w-full cursor-not-allowed rounded-xl border bg-muted/60 px-3.5 py-2 text-sm text-muted-foreground outline-none"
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
    </>
  );
}
