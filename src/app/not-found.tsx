"use client";

import { useEffect } from "react";
import Link from "next/link";
import { BookOpen, Home, Library } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  useEffect(() => {
    document.title = "BookNook | Page Not Found";
  }, []);

  return (
    <section className="mx-auto flex min-h-[72vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
        <BookOpen className="h-7 w-7" />
      </div>

      <p className="text-xs font-bold tracking-widest text-primary uppercase">
        ERROR 404
      </p>

      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Page Not Found
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        The page or book shelf you are looking for doesn&apos;t exist or may
        have been moved. Head back to the library to keep reading.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "gap-2 rounded-full px-6 font-semibold",
          )}
        >
          <Home className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>

        <Link
          href="/books"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "gap-2 rounded-full px-6 font-semibold",
          )}
        >
          <Library className="h-4 w-4" />
          <span>Browse All Books</span>
        </Link>
      </div>
    </section>
  );
}