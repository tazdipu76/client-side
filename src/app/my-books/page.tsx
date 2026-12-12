"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Edit3, Loader2, Plus, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import { Button, buttonVariants } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";
import { authClient, authFetch, syncJwtToken } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface MyBook {
  _id: string;
  title: string;
  author: string;
  category: string;
  image: string;
  description?: string;
  totalCopies: number;
  availableCopies: number;
  addedDate?: string;
}

const CATEGORIES = ["Fiction", "Science", "History", "Kids", "Others"];

function MyBooksContent() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const userEmail = user?.email || "";

  const [books, setBooks] = useState<MyBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Edit Modal state
  const [editingBook, setEditingBook] = useState<MyBook | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAuthor, setEditAuthor] = useState("");
  const [editCategory, setEditCategory] = useState("Fiction");
  const [editImage, setEditImage] = useState("");
  const [editTotalCopies, setEditTotalCopies] = useState("1");
  const [editDescription, setEditDescription] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirm Modal state
  const [bookToDelete, setBookToDelete] = useState<MyBook | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    document.title = "BookNook | My Books";
  }, []);

  const fetchMyBooks = useCallback(async () => {
    if (!userEmail) return;

    try {
      setLoading(true);
      setError("");

      const res = await fetch(
        `${API_BASE_URL}/books?email=${encodeURIComponent(userEmail)}`,
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to load your books.");
      }

      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not fetch your books.",
      );
    } finally {
      setLoading(false);
    }
  }, [userEmail]);

  useEffect(() => {
    fetchMyBooks();
  }, [fetchMyBooks]);

  const openEditModal = (book: MyBook) => {
    setEditingBook(book);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditCategory(book.category || "Fiction");
    setEditImage(book.image);
    setEditTotalCopies(String(book.totalCopies ?? 1));
    setEditDescription(book.description || "");
  };

  const handleUpdateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook) return;

    const copiesNum = Number(editTotalCopies);
    if (!editTitle.trim() || !editAuthor.trim() || !editImage.trim()) {
      toast.error("Title, Author, and Image URL are required.");
      return;
    }
    if (!Number.isFinite(copiesNum) || copiesNum < 1) {
      toast.error("Total copies must be at least 1.");
      return;
    }

    try {
      setSavingEdit(true);

      if (userEmail) {
        await syncJwtToken({ email: userEmail, name: user?.name || "Reader" });
      }

      const res = await authFetch(`/books/${editingBook._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: editTitle.trim(),
          author: editAuthor.trim(),
          category: editCategory,
          image: editImage.trim(),
          totalCopies: Math.floor(copiesNum),
          description: editDescription.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to update book.");
      }

      setBooks((prev) =>
        prev.map((item) =>
          item._id === editingBook._id ? { ...item, ...data } : item,
        ),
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

  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;

    try {
      setDeletingId(bookToDelete._id);

      if (userEmail) {
        await syncJwtToken({ email: userEmail, name: user?.name || "Reader" });
      }

      const res = await authFetch(`/books/${bookToDelete._id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to delete book.");
      }

      setBooks((prev) => prev.filter((item) => item._id !== bookToDelete._id));
      setBookToDelete(null);
      toast.success("Book deleted from your shelf.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete book.",
      );
    } finally {
      setDeletingId(null);
    }
  };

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

      {loading ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            Loading your books...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-8 text-center">
          <p className="text-sm font-semibold text-destructive">{error}</p>
        </div>
      ) : books.length === 0 ? (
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
      ) : (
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
                          onClick={() => openEditModal(book)}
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
      )}

      {/* Edit Book Modal */}
      {editingBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-book-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-2xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border bg-card p-6 text-card-foreground shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="edit-book-modal-title"
                  className="text-xl font-bold text-foreground"
                >
                  Edit Book
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Update details for &ldquo;{editingBook.title}&rdquo;.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBook(null)}
                aria-label="Close edit modal"
                className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateBook} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="edit-title"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Title
                </label>
                <input
                  id="edit-title"
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-author"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Author
                  </label>
                  <input
                    id="edit-author"
                    type="text"
                    required
                    value={editAuthor}
                    onChange={(e) => setEditAuthor(e.target.value)}
                    className="w-full rounded-xl border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-category"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Category
                  </label>
                  <select
                    id="edit-category"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full rounded-xl border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="edit-image"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Image URL
                  </label>
                  <input
                    id="edit-image"
                    type="url"
                    required
                    value={editImage}
                    onChange={(e) => setEditImage(e.target.value)}
                    className="w-full rounded-xl border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-copies"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Total Copies
                  </label>
                  <input
                    id="edit-copies"
                    type="number"
                    min={1}
                    required
                    value={editTotalCopies}
                    onChange={(e) => setEditTotalCopies(e.target.value)}
                    className="w-full rounded-xl border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-description"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Description
                </label>
                <textarea
                  id="edit-description"
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={savingEdit}
                  onClick={() => setEditingBook(null)}
                  className="rounded-full px-5"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-full px-6 font-semibold"
                >
                  {savingEdit ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirm Modal */}
      {bookToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-2xs"
        >
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-xl">
            <h2
              id="delete-modal-title"
              className="text-lg font-bold text-foreground"
            >
              Delete Book
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {bookToDelete.title}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={Boolean(deletingId)}
                onClick={() => setBookToDelete(null)}
                className="rounded-full px-5"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={Boolean(deletingId)}
                onClick={handleConfirmDelete}
                className="rounded-full px-5 font-semibold"
              >
                {deletingId ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Confirm Delete</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default function MyBooksPage() {
  return (
    <ProtectedRoute>
      <MyBooksContent />
    </ProtectedRoute>
  );
}