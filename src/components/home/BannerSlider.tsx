"use client";

import {
  ArrowRight,
  BookMarked,
  Clock,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import React from "react";
import { Autoplay, EffectFade, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-fade";

interface BannerSlideItem {
  id: number;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
}

const BANNER_SLIDES: BannerSlideItem[] = [
  {
    id: 1,
    badge: "BOOKNOOK DIGITAL SHELF",
    title: "Discover, borrow, and return books effortlessly.",
    subtitle:
      "Explore fiction, science, history, and kids' reads in one calm, community-driven online library.",
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Warm library bookshelves filled with classic and modern books",
  },
  {
    id: 2,
    badge: "FRESH COMMUNITY ADDITIONS",
    title: "New stories added by readers every single day.",
    subtitle:
      "Share your favorite titles with fellow members and reserve available copies in just a few clicks.",
    image:
      "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Quiet reading hall with tall wooden bookcases",
  },
  {
    id: 3,
    badge: "FLEXIBLE READING WINDOW",
    title: "Read at your pace and return when you are ready.",
    subtitle:
      "Track every borrowed book, due date, and available copy cleanly from your personal dashboard.",
    image:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Open books stacked on a study table",
  },
  {
    id: 4,
    badge: "CURATED FOR ALL AGES",
    title: "From timeless classics to curious young minds.",
    subtitle:
      "Browse handpicked collections across categories and jump straight into your next great read.",
    image:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Colorful row of books in a cozy library",
  },
];

const HERO_HIGHLIGHTS = [
  {
    icon: BookMarked,
    title: "Diverse Categories",
    description: "Fiction, Science, History & Kids",
  },
  {
    icon: Clock,
    title: "Quick Borrowing",
    description: "Reserve open copies in seconds",
  },
  {
    icon: RotateCcw,
    title: "Simple Returns",
    description: "One-click return & live stock",
  },
  {
    icon: ShieldCheck,
    title: "Member Protected",
    description: "Safe tracking for every borrow",
  },
];

export default function BannerSlider() {
  return (
    <section
      aria-label="Featured Library Banner"
      className="relative w-full overflow-hidden"
    >
      <Swiper
        modules={[Autoplay, Pagination, Navigation, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        slidesPerView={1}
        loop={true}
        speed={700}
        autoplay={{
          delay: 4800,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        pagination={{
          clickable: true,
        }}
        navigation={true}
        className="booknook-hero-swiper h-[520px] w-full md:h-[600px] lg:h-[640px]"
      >
        {BANNER_SLIDES.map((slide) => (
          <SwiperSlide key={slide.id} className="relative h-full w-full">
            {/* Background Image */}
            <img
              src={slide.image}
              alt={slide.imageAlt}
              className="h-full w-full object-cover object-center"
            />

            {/* Dark Readability Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/55 to-black/80" />

            {/* Centered Hero Content */}
            <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col items-center justify-center px-4 pb-24 text-center text-white md:px-8 md:pb-28">
              <span className="mb-4 inline-flex items-center rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs font-semibold tracking-wider uppercase backdrop-blur-xs">
                {slide.badge}
              </span>

              <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                {slide.title}
              </h1>

              <p className="mt-4 max-w-2xl text-sm text-white/85 sm:text-base md:text-lg">
                {slide.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/books"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-12 rounded-full px-7 text-sm font-semibold shadow-md md:text-base",
                  )}
                >
                  <span>Browse Books</span>
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>

                <Link
                  href="/add-book"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-12 rounded-full border-white/35 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/20 hover:text-white md:text-base",
                  )}
                >
                  Contribute a Book
                </Link>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Bottom Info Strip */}
      <div className="relative z-20 mx-auto -mt-14 max-w-6xl px-4 md:-mt-16 md:px-8">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border bg-card/95 p-4 shadow-lg backdrop-blur-md md:grid-cols-4 md:gap-6 md:rounded-full md:px-8 md:py-4">
          {HERO_HIGHLIGHTS.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3 text-left"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                  <IconComponent className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground md:text-sm">
                    {item.title}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground md:text-xs">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Swiper pagination & arrow theme sync */}
      <style jsx global>{`
        .booknook-hero-swiper .swiper-pagination {
          bottom: 72px !important;
        }
        @media (min-width: 768px) {
          .booknook-hero-swiper .swiper-pagination {
            bottom: 84px !important;
          }
        }
        .booknook-hero-swiper .swiper-pagination-bullet {
          background: rgba(255, 255, 255, 0.55);
          opacity: 1;
          width: 8px;
          height: 8px;
          transition: all 0.25s ease;
        }
        .booknook-hero-swiper .swiper-pagination-bullet-active {
          background: var(--primary);
          width: 24px;
          border-radius: 9999px;
        }
        .booknook-hero-swiper .swiper-button-next,
        .booknook-hero-swiper .swiper-button-prev {
          color: #ffffff;
          background: rgba(0, 0, 0, 0.35);
          width: 40px;
          height: 40px;
          border-radius: 9999px;
          backdrop-filter: blur(4px);
        }
        .booknook-hero-swiper .swiper-button-next::after,
        .booknook-hero-swiper .swiper-button-prev::after {
          font-size: 15px;
          font-weight: 700;
        }
        @media (max-width: 639px) {
          .booknook-hero-swiper .swiper-button-next,
          .booknook-hero-swiper .swiper-button-prev {
            display: none;
          }
        }
      `}</style>
    </section>
  );
}
