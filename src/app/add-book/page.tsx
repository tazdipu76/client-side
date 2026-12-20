"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Loader2, BookPlus } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";


const CATEGORIES = ["Fiction", "Science", "History", "Kids", "Others"];

export default function AddBookPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("Fiction");
  const [imageUrl, setImageUrl] = useState("");
  const [totalCopies, setTotalCopies] = useState("3");
  const [description, setDescription] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "BookNook | Add Book";
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error(
        "imgbb API key not found. Please paste an image URL or add NEXT_PUBLIC_IMGBB_API_KEY.",
      );
      return;
    }

    try {
      setUploadingImage(true);
      setError("");

      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          body: formData,
        },
      );

      const data = await res.json();
      if (!res.ok || !data?.success || !data?.data?.display_url) {
        throw new Error(data?.error?.message || "Image upload failed.");
      }

      setImageUrl(data.data.display_url);
      toast.success("Cover image uploaded to imgbb.");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to upload cover image.";
      setError(msg);
      toast.error(msg);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const copiesNumber = Number(totalCopies);
    if (!title.trim() || !author.trim() || !imageUrl.trim()) {
      const msg = "Title, Author, and Image URL are required.";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (!Number.isFinite(copiesNumber) || copiesNumber < 1) {
      const msg = "Total copies must be at least 1.";
      setError(msg);
      toast.error(msg);
      return;
    }

    try {
      setSubmitting(true);

      // Better Auth থেকে সরাসরি JWT টোকেন নেওয়া হচ্ছে
      const token = await getTokenFromClient();

      if (!token) {
        throw new Error("You must be logged in to add a book.");
      }

      // ব্যাকএন্ডের API URL (আপনার .env অনুযায়ী ভেরিয়েবলের নাম চেক করে নেবেন)
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

      const res = await fetch(`${apiUrl}/books`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          category,
          image: imageUrl.trim(),
          description: description.trim(),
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
      const msg = err instanceof Error ? err.message : "Could not save book.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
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
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="book-title"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Title
          </label>
          <input
            id="book-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. The Midnight Library"
            className="w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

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
              type="text"
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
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
              value={category}
              onChange={(e) => setCategory(e.target.value)}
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
              type="url"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://i.ibb.co/..."
              className="w-full flex-1 rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />

            <label className="inline-flex h-10.5 cursor-pointer items-center justify-center gap-2 rounded-xl border bg-secondary px-4 text-xs font-semibold text-secondary-foreground transition hover:bg-secondary/80">
              {uploadingImage ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              ) : (
                <Upload className="h-4 w-4 text-primary" />
              )}
              <span>{uploadingImage ? "Uploading..." : "Upload imgbb"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploadingImage}
                className="hidden"
              />
            </label>
          </div>

          {imageUrl && (
            <div className="mt-3 overflow-hidden rounded-xl border bg-muted/50 p-2">
              <img
                src={imageUrl}
                alt="Book cover preview"
                className="h-40 w-full rounded-lg object-cover"
              />
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="book-copies"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Total Copies
          </label>
          <input
            id="book-copies"
            type="number"
            min={1}
            required
            value={totalCopies}
            onChange={(e) => setTotalCopies(e.target.value)}
            className="w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label
            htmlFor="book-description"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Description
          </label>
          <textarea
            id="book-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write a short summary or note about this book..."
            className="w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <Button
          type="submit"
          disabled={submitting || uploadingImage}
          className="h-11 w-full rounded-full text-sm font-semibold"
        >
          {submitting ? (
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