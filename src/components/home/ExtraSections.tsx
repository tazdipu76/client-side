"use client";

import Link from "next/link";
import {
  BookPlus,
  BookCheck,
  RotateCcw,
  Quote,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BORROWING_STEPS = [
  {
    step: "01",
    title: "Browse & Pick a Book",
    description:
      "Explore Fiction, Science, History, Kids, and more to check live copy availability before you borrow.",
    icon: BookCheck,
    cardClass: "bg-[var(--feature-lavender)]",
  },
  {
    step: "02",
    title: "Add or Borrow in One Click",
    description:
      "Reserve an open copy with your member account or share new books with the BookNook community.",
    icon: BookPlus,
    cardClass: "bg-[var(--feature-cream)]",
  },
  {
    step: "03",
    title: "Read & Return Smoothly",
    description:
      "Keep track of your active borrows and return books anytime so other readers can enjoy them next.",
    icon: RotateCcw,
    cardClass: "bg-[var(--feature-mint)]",
  },
];

const READER_REVIEWS = [
  {
    name: "Nusrat Jahan",
    role: "Fiction & History Reader",
    quote:
      "Finding books and keeping track of what I borrowed feels calm, fast, and organized without any clutter.",
  },
  {
    name: "Mahmudul Hasan",
    role: "Science Enthusiast",
    quote:
      "Being able to see available copies right away and return books in a single click makes reading a daily habit.",
  },
  {
    name: "Farzana Akter",
    role: "Kids Story Contributor",
    quote:
      "Adding new books for younger readers is super simple, and the layout looks crisp in both light and dark mode.",
  },
];

const POPULAR_CATEGORIES = ["Fiction", "Science", "History", "Kids", "Others"];

export default function ExtraSections() {
  return (
    <div className="space-y-20 py-8 md:space-y-28 md:py-12">
      {/* Extra Static Section 1: How Borrowing Works */}
      <section
        aria-labelledby="how-it-works-heading"
        className="mx-auto max-w-7xl px-4 md:px-8"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 md:mb-12 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              HOW IT WORKS
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl"
            >
              Simple steps to borrow and share books.
            </h2>
          </div>

          <p className="max-w-md text-sm text-muted-foreground">
            Designed for effortless reading—whether you are picking up a story
            for the weekend or adding a fresh copy to the shelf.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {BORROWING_STEPS.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.step}
                className={cn(
                  "flex h-full flex-col justify-between rounded-2xl border p-6 transition-transform duration-200 hover:-translate-y-1",
                  item.cardClass,
                )}
              >
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-background/90 text-primary shadow-xs">
                      <IconComponent className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                      STEP {item.step}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Extra Static Section 2: Reader Voices & Shelf Categories */}
      <section
        aria-labelledby="reader-voices-heading"
        className="bg-primary text-primary-foreground py-16 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-primary-foreground/85 uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span>READER COMMUNITY</span>
              </p>
              <h2
                id="reader-voices-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl"
              >
                Loved by everyday book lovers.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {POPULAR_CATEGORIES.map((category) => (
                <span
                  key={category}
                  className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-xs"
                >
                  {category}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {READER_REVIEWS.map((review) => (
              <article
                key={review.name}
                className="flex h-full flex-col justify-between rounded-2xl bg-card p-6 text-card-foreground shadow-md"
              >
                <div>
                  <Quote className="mb-4 h-6 w-6 text-primary" />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 border-t pt-4">
                  <p className="text-sm font-bold text-foreground">
                    {review.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{review.role}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              href="/books"
              className={cn(
                buttonVariants({ variant: "secondary", size: "lg" }),
                "h-12 rounded-full px-7 text-sm font-semibold",
              )}
            >
              <span>Explore All Categories</span>
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}