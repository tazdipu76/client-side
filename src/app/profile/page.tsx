"use client";

import { useEffect } from "react";
import ProfileDashboard from "@/components/profile/ProfileDashboard";

export default function ProfilePage() {
  useEffect(() => {
    document.title = "BookNook | Profile";
  }, []);

  return <ProfileDashboard />;
}
