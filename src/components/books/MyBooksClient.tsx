"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, Edit3, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { Button, buttonVariants } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { cn } from "@/lib/utils";
import EditBookModal, { MyBook } from "@/components/books/EditBookModal";
import DeleteBookModal from "@/components/books/DeleteBookModal";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

interface MyBooksClientProps {
  initialBooks: MyBook[];
}

export default function MyBooksClient({ initialBooks }: MyBooksClientProps) {
  const [books, setBooks] = useState<MyBook[]>(initialBooks);

  // Edit & Delete Modal state
  const [editingBook, setEditingBook] = useState<MyBook | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [bookToDelete, setBookToDelete] = useState<MyBook | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // PATCH /books/:id (Protected by verifyJWT)
  const handleUpdateBook = async (
    bookId: string,
    updatedData: {
      title: string;
      author: string;
      category: string;
      image: string;
      totalCopies: number;
      description: string;
    },
  ) => {
    try {
      setSavingEdit(true);

      const token = await getTokenFromClient();
      if (!token) {
        throw new Error("Unauthorized: Please log in again.");
      }

      const res = await fetch(`${API_BASE_URL}/books/${bookId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to update book.");
      }

      setBooks((prev) =>
        prev.map((item) => (item._id === bookId ? { ...item, ...data } : item)),
      );
      setEditingBook(null);
      toast.success("Book updated successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update book.",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // DELETE /books/:id (Protected by verifyJWT)
  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;

    try {
      setDeletingId(bookToDelete._id);

      const token = await getTokenFromClient();
      if (!token) {
        throw new Error("Unauthorized: Please log in again.");
      }

      const res = await fetch(`${API_BASE_URL}/books/${bookToDelete._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to delete book.");
      }

      setBooks((prev) =>
        prev.filter((item) => item._id !== (data?.id || bookToDelete._id)),
      );
      setBookToDelete(null);
      toast.success(data?.message || "Book deleted from your shelf.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete book.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (books.length === 0) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8 text-center">
        <BookOpen className="h-9 w-9 text-muted-foreground" />
        <h2 className="text-lg font-bold text-foreground">
          No books added yet
        </h2>
        <p className="max-w-md text-sm text-muted-foreground">
          You haven&apos;t added any books to the catalog yet. Start by adding
          your first book.
        </p>
        <Link
          href="/add-book"
          className={cn(
            buttonVariants({ variant: "default" }),
            "mt-2 rounded-full px-6 font-semibold",
          )}
        >
          Add a Book
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b bg-muted/60 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              <tr>
                <th className="px-5 py-3.5">Book</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Copies</th>
                <th className="px-5 py-3.5">Added Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {books.map((book) => (
                <tr
                  key={book._id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={book.image}
                        alt={book.title}
                        className="h-14 w-11 shrink-0 rounded-lg border object-cover"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/books/${book._id}`}
                          className="line-clamp-1 font-bold text-foreground hover:text-primary"
                        >
                          {book.title}
                        </Link>
                        <p className="line-clamp-1 text-xs text-muted-foreground">
                          {book.author}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                      {book.category}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-xs font-medium text-foreground">
                    <span className="font-bold text-primary">
                      {book.availableCopies ?? book.totalCopies}
                    </span>{" "}
                    / {book.totalCopies} available
                  </td>

                  <td className="px-5 py-4 text-xs text-muted-foreground">
                    {book.addedDate || "—"}
                  </td>

                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingBook(book)}
                        className="gap-1.5 rounded-full"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Button>

                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setBookToDelete(book)}
                        className="gap-1.5 rounded-full"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <EditBookModal
        book={editingBook}
        saving={savingEdit}
        onClose={() => setEditingBook(null)}
        onSave={handleUpdateBook}
      />

      <DeleteBookModal
        book={bookToDelete}
        deleting={Boolean(deletingId)}
        onClose={() => setBookToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}

