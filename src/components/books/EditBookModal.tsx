"use client";

import React, { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";

export interface MyBook {
  _id: string;
  title: string;
  author: string;
  category: string;
  image: string;
  description?: string;
  totalCopies: number;
  availableCopies: number;
  addedDate?: string;
  addedByEmail?: string; // ১. ইমেইল ফিল্ড যোগ করা হলো
}

const CATEGORIES = ["Fiction", "Science", "History", "Kids", "Others"];

interface EditBookModalProps {
  book: MyBook | null;
  saving: boolean;
  onClose: () => void;
  onSave: (
    bookId: string,
    updatedData: {
      title: string;
      author: string;
      category: string;
      image: string;
      totalCopies: number;
      description: string;
    },
  ) => Promise<void>;
}

export default function EditBookModal({
  book,
  saving,
  onClose,
  onSave,
}: EditBookModalProps) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("Fiction");
  const [image, setImage] = useState("");
  const [totalCopies, setTotalCopies] = useState("1");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (book) {
      setTitle(book.title);
      setAuthor(book.author);
      setCategory(book.category || "Fiction");
      setImage(book.image);
      setTotalCopies(String(book.totalCopies ?? 1));
      setDescription(book.description || "");
    }
  }, [book]);

  if (!book) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const copiesNum = Math.floor(Number(totalCopies));
    if (!title.trim() || !author.trim() || !image.trim()) {
      toast.error("Title, Author, and Image URL are required.");
      return;
    }
    if (!Number.isFinite(copiesNum) || copiesNum < 0) {
      toast.error("Invalid total copies.");
      return;
    }

    await onSave(book._id, {
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      image: image.trim(),
      totalCopies: copiesNum,
      description: description.trim(),
    });
  };

  return (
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
              Update details for &ldquo;{book.title}&rdquo;.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close edit modal"
            className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* ২. Read-only Email Field */}
          <div>
            <label
              htmlFor="edit-email"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Added By (Email)
            </label>
            <input
              id="edit-email"
              type="email"
              value={book.addedByEmail || ""}
              readOnly
              className="w-full cursor-not-allowed rounded-xl border bg-muted/60 px-3.5 py-2 text-sm text-muted-foreground outline-none"
            />
          </div>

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
              value={title}
              onChange={(e) => setTitle(e.target.value)}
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
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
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
                value={category}
                onChange={(e) => setCategory(e.target.value)}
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
                value={image}
                onChange={(e) => setImage(e.target.value)}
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
                min={0}
                required
                value={totalCopies}
                onChange={(e) => setTotalCopies(e.target.value)}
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
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={onClose}
              className="rounded-full px-5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="rounded-full px-6 font-semibold"
            >
              {saving ? (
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
  );
}