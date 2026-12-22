
import type { Metadata } from "next";
import AddBookForm from "@/components/books/AddBookForm";

export const metadata: Metadata = {
  title: "BookNook | Add Book",
  description: "Share your favorite books with BookNook readers.",
};

export default function AddBookPage() {
  return <AddBookForm />;
}
