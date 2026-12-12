"use client";

import { useEffect } from "react";
import BannerSlider from "@/components/home/BannerSlider";
import ExtraSections from "@/components/home/ExtraSections";
import NewArrivalsSection from "@/components/home/NewArrivalsSection";

export default function HomePage() {
  useEffect(() => {
    document.title = "BookNook | Home";
  }, []);

  return (
    <>
      <BannerSlider />
      <NewArrivalsSection />
      <ExtraSections />
    </>
  );
}
