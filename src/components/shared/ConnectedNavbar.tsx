"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";
import Navbar from "@/components/shared/Navbar";
import { authClient, clearStoredToken, syncJwtToken } from "@/lib/auth-client";

export default function ConnectedNavbar() {
  const { data: session } = authClient.useSession();

  useEffect(() => {
    if (session?.user?.email) {
      syncJwtToken({
        email: session.user.email,
        name: session.user.name,
      });
    } else if (!session?.user) {
      clearStoredToken();
    }
  }, [session?.user]);

  const handleLogout = async () => {
    clearStoredToken();
    await authClient.signOut();
    toast.success("Logged out successfully.");
  };

  // Keep handleLogout available if wired to an event or context later
  void handleLogout;

  return <Navbar />;
}