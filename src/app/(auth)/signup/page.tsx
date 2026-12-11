"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { signInSocial, signUp } from "@/lib/actions/auth-actions";

const SignUpPage = () => {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSocialAuth = async (provider: "google" | "github") => {
    setIsLoading(true);
    setError("");

    try {
      const url = await signInSocial(provider);
      window.location.assign(url);
      toast.success("লগ ইন সফল হয়েছে");
    } catch (err) {
      setError(
        `Authentication error: ${
          err instanceof Error ? err.message : "Unknown error"
        }`,
      );
      toast.error("লগ ইন সফল হয়নি।");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("পাসওয়ার্ড দুটি মেলেনি!");
      return;
    }

    setIsLoading(true);

    try {
      const res = await signUp({ name, email, password });

      if (!res.user) {
        setError("Failed to create an account");
        return;
      }

      toast.success("সাইন আপ সফল হয়েছে");
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(
        `Authentication error: ${
          err instanceof Error ? err.message : "Unknown error"
        }`,
      );
      toast.error("সাইন আপ সফল হয়নি।");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f2f5f3] flex flex-col items-center justify-center px-4 py-10">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          অ্যাকাউন্ট তৈরি করুন
        </h1>
        <p className="text-sm text-gray-500 mt-1.5">
          বিনা খরচে সাইন আপ করে সব বিস্তারিত দাম দেখুন।
        </p>
      </div>

      {/* Main Card */}
      <Card className="w-full max-w-[420px] bg-white border border-gray-200/80 shadow-xs rounded-2xl">
        <CardContent className="p-6 sm:p-7">
          <form onSubmit={handleEmailAuth} className="space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="name"
                className="text-xs font-medium text-gray-700"
              >
                নাম
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="যেমন: রহিম উদ্দীন"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-10 border-gray-200 bg-white text-sm shadow-none focus-visible:ring-1"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-xs font-medium text-gray-700"
              >
                ইমেইল
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-10 border-gray-200 bg-white text-sm shadow-none focus-visible:ring-1"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="password"
                className="text-xs font-medium text-gray-700"
              >
                পাসওয়ার্ড
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="কমপক্ষে ৮ অক্ষর"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-10 border-gray-200 bg-white text-sm shadow-none focus-visible:ring-1"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="confirmPassword"
                className="text-xs font-medium text-gray-700"
              >
                পাসওয়ার্ড নিশ্চিত করুন
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="আবার লিখুন"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="h-10 border-gray-200 bg-white text-sm shadow-none focus-visible:ring-1"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 bg-[#0d8a3e] hover:bg-[#0a7333] text-white font-medium text-sm rounded-md mt-2"
            >
              {isLoading ? "অপেক্ষা করুন..." : "অ্যাকাউন্ট তৈরি করুন"}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <Separator className="flex-1 bg-gray-200" />
            <span className="text-xs text-gray-400">অথবা</span>
            <Separator className="flex-1 bg-gray-200" />
          </div>

          {/* Social Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              disabled={isLoading}
              onClick={() => handleSocialAuth("google")}
              className="h-10 border-gray-200 bg-white hover:bg-gray-50 text-gray-800 text-xs font-medium rounded-md px-3 gap-2"
            >
              <FcGoogle className="w-4 h-4 shrink-0" />
              Google দিয়ে চালিয়ে যান
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={isLoading}
              onClick={() => handleSocialAuth("github")}
              className="h-10 border-gray-200 bg-white hover:bg-gray-50 text-gray-800 text-xs font-medium rounded-md px-3 gap-2"
            >
              <FaGithub className="w-4 h-4 shrink-0 text-gray-900" />
              GitHub দিয়ে চালিয়ে যান
            </Button>
          </div>

          {/* Sign in link */}
          <p className="text-center text-xs text-gray-500 mt-5">
            অ্যাকাউন্ট আছে?{" "}
            <Link
              href="/signin"
              className="text-xs font-medium text-[#0d8a3e] hover:underline"
            >
              সাইন ইন করুন
            </Link>
          </p>
        </CardContent>
      </Card>

      {/* Back to home */}
      <Link href="/" className="mt-6 text-xs text-gray-500 hover:text-gray-700">
        ← হোম পেজে ফিরে যান
      </Link>
    </div>
  );
};

export default SignUpPage;