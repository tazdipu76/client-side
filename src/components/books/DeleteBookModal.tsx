"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MyBook } from "./EditBookModal";

interface DeleteBookModalProps {
  book: MyBook | null;
  deleting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function DeleteBookModal({
  book,
  deleting,
  onClose,
  onConfirm,
}: DeleteBookModalProps) {
  if (!book) return null;

  return (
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
          <span className="font-semibold text-foreground">{book.title}</span>?
          This action cannot be undone.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={deleting}
            onClick={onClose}
            className="rounded-full px-5"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={deleting}
            onClick={onConfirm}
            className="rounded-full px-5 font-semibold"
          >
            {deleting ? (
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
  );
}