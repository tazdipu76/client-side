
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Loader2, BookPlus } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import { uploadImageToImgBB } from "@/lib/upload-image";

const CATEGORIES = ["Fiction", "Science", "History", "Kids", "Others"];

export default function AddBookForm() {
  const router = useRouter();

  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    category: "Fiction",
    imageUrl: "",
    totalCopies: "3",
    description: "",
    uploadingImage: false,
    submitting: false,
    error: "",
  });

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Upload image to ImgBB
  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      setFormData((prev) => ({
        ...prev,
        uploadingImage: true,
        error: "",
      }));

      const uploadedUrl = await uploadImageToImgBB(file);

      setFormData((prev) => ({
        ...prev,
        imageUrl: uploadedUrl,
      }));

      toast.success("Cover image uploaded successfully.");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to upload cover image.";

      setFormData((prev) => ({
        ...prev,
        error: msg,
      }));

      toast.error(msg);
    } finally {
      setFormData((prev) => ({
        ...prev,
        uploadingImage: false,
      }));

      e.target.value = "";
    }
  };

  // Submit book
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setFormData((prev) => ({
      ...prev,
      error: "",
    }));

    const copiesNumber = Number(formData.totalCopies);

    if (
      !formData.title.trim() ||
      !formData.author.trim() ||
      !formData.imageUrl.trim()
    ) {
      const msg = "Title, Author, and Image URL are required.";

      setFormData((prev) => ({
        ...prev,
        error: msg,
      }));

      toast.error(msg);
      return;
    }

    if (!Number.isFinite(copiesNumber) || copiesNumber < 1) {
      const msg = "Total copies must be at least 1.";

      setFormData((prev) => ({
        ...prev,
        error: msg,
      }));

      toast.error(msg);
      return;
    }

    try {
      setFormData((prev) => ({
        ...prev,
        submitting: true,
      }));

      const token = await getTokenFromClient();

      if (!token) {
        throw new Error("You must be logged in to add a book.");
      }

      const apiUrl = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      ).replace(/\/+$/, "");

      const res = await fetch(`${apiUrl}/books`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          author: formData.author.trim(),
          category: formData.category,
          image: formData.imageUrl.trim(),
          description: formData.description.trim(),
          totalCopies: Math.floor(copiesNumber),
          addedByName: user?.name || "Reader",
          addedByEmail: user?.email || "",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to add book.");
      }

      toast.success("Book added to BookNook!");

      router.push("/books");
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not save book.";

      setFormData((prev) => ({
        ...prev,
        error: msg,
      }));

      toast.error(msg);
    } finally {
      setFormData((prev) => ({
        ...prev,
        submitting: false,
      }));
    }
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-12 md:px-8 md:py-16">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          CONTRIBUTE TO THE SHELF
        </p>

        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Add a New Book
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Share a book with readers on BookNook. Available copies will start
          equal to your total copies.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border bg-card p-6 text-card-foreground shadow-2xs sm:p-8"
      >
        {/* Error Message */}
        {formData.error && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
          >
            {formData.error}
          </div>
        )}

        {/* Book Title */}
        <div>
          <label
            htmlFor="book-title"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Title
          </label>

          <input
            id="book-title"
            name="title"
            type="text"
            required
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. The Midnight Library"
            className="w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Author and Category */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="book-author"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Author
            </label>

            <input
              id="book-author"
              name="author"
              type="text"
              required
              value={formData.author}
              onChange={handleChange}
              placeholder="e.g. Matt Haig"
              className="w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label
              htmlFor="book-category"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Category
            </label>

            <select
              id="book-category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Logged-in User Information - Read Only */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Added By
            </label>

            <input
              id="username"
              type="text"
              value={user?.name ?? ""}
              readOnly
              placeholder="User name"
              className="w-full cursor-not-allowed rounded-xl border bg-muted px-3.5 py-2.5 text-sm text-muted-foreground outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="user-email"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              User Email
            </label>

            <input
              id="user-email"
              type="email"
              value={user?.email ?? ""}
              readOnly
              placeholder="User email"
              className="w-full cursor-not-allowed rounded-xl border bg-muted px-3.5 py-2.5 text-sm text-muted-foreground outline-none"
            />
          </div>
        </div>

        {/* Book Image URL */}
        <div>
          <label
            htmlFor="book-image"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Image URL
          </label>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              id="book-image"
              name="imageUrl"
              type="url"
              required
              value={formData.imageUrl}
              onChange={handleChange}
              placeholder="https://i.ibb.co/..."
              className="w-full flex-1 rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />

            <label className="inline-flex h-10.5 cursor-pointer items-center justify-center gap-2 rounded-xl border bg-secondary px-4 text-xs font-semibold text-secondary-foreground transition hover:bg-secondary/80">
              {formData.uploadingImage ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              ) : (
                <Upload className="h-4 w-4 text-primary" />
              )}

              <span>
                {formData.uploadingImage ? "Uploading..." : "Upload imgbb"}
              </span>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={formData.uploadingImage}
                className="hidden"
              />
            </label>
          </div>

          {/* Image Preview */}
          {formData.imageUrl && (
            <div className="mt-3 overflow-hidden rounded-xl border bg-muted/50 p-2">
              <img
                src={formData.imageUrl}
                alt="Book cover preview"
                className="h-40 w-full rounded-lg object-cover"
              />
            </div>
          )}
        </div>

        {/* Total Copies */}
        <div>
          <label
            htmlFor="book-copies"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Total Copies
          </label>

          <input
            id="book-copies"
            name="totalCopies"
            type="number"
            min={1}
            required
            value={formData.totalCopies}
            onChange={handleChange}
            className="w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="book-description"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Description
          </label>

          <textarea
            id="book-description"
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Write a short summary or note about this book..."
            className="w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={formData.submitting || formData.uploadingImage}
          className="h-11 w-full rounded-full text-sm font-semibold"
        >
          {formData.submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              <span>Saving Book...</span>
            </>
          ) : (
            <>
              <BookPlus className="mr-2 h-4 w-4" />
              <span>Add Book</span>
            </>
          )}
        </Button>
      </form>
    </section>
  );
}
