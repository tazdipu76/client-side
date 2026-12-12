"use client";

import { useEffect } from "react";
import ProfileDashboard from "@/components/profile/ProfileDashboard";
import ProtectedRoute from "@/components/shared/ProtectedRoute";

export default function ProfilePage() {
  useEffect(() => {
    document.title = "BookNook | Profile";
  }, []);

  return (
    <ProtectedRoute>
      <ProfileDashboard />
    </ProtectedRoute>
  );
}