import type { Metadata } from "next";
import ProfileDashboard from "@/components/profile/ProfileDashboard";
import { getCurrentUser } from "@/lib/actions/auth-actions";

export const metadata: Metadata = {
  title: "BookNook | Profile",
};


export default async function ProfilePage() {
  const user = await getCurrentUser();
  return <ProfileDashboard user={user} />;
}
