"use client";

import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaGithub } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface SignUpFormProps {
  apiBaseUrl?: string;
}

const SignUpForm = ({ apiBaseUrl }: SignUpFormProps) => {
  const router = useRouter();
  const baseUrl = (apiBaseUrl || process.env.NEXT_PUBLIC_API_URL || "").replace(
    /\/+$/,
    ""
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSocialAuth = (provider: "google" | "github") => {
    setError("");

    if (!baseUrl) {
      setError("API server URL (NEXT_PUBLIC_API_URL) is not configured.");
      toast.error("Sign up failed.");
      return;
    }

    setIsLoading(true);
    window.location.assign(`${baseUrl}/api/auth/${provider}?callbackUrl=%2F`);
  };

  const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail) {
      setError("Please enter your name and email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError(
        "Password must include at least one uppercase and one lowercase letter."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    if (!baseUrl) {
      setError("API server URL (NEXT_PUBLIC_API_URL) is not configured.");
      toast.error("Sign up failed.");
      return;
    }

    setIsLoading(true);
    let shouldKeepLoading = false;

    try {
      const res = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          password,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.user) {
        const message = data?.message || "Failed to create an account.";
        setError(message);
        toast.error(message);
        return;
      }

      shouldKeepLoading = true;
      toast.success("Account created successfully.");
      router.replace("/");
      router.refresh();
    } catch (err) {
      const message = `Authentication error: ${
        err instanceof Error ? err.message : "Unknown error"
      }`;
      setError(message);
      toast.error("Sign up failed.");
    } finally {
      if (!shouldKeepLoading) {
        setIsLoading(false);
      }
    }
  };

  return (
    <>
      <form onSubmit={handleEmailAuth} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-xs font-medium text-foreground">
            Name
          </Label>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Rahim Uddin"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isLoading}
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="email"
            className="text-xs font-medium text-foreground"
          >
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="password"
            className="text-xs font-medium text-foreground"
          >
            Password
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 chars, uppercase & lowercase"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
            aria-invalid={Boolean(error)}
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="confirmPassword"
            className="text-xs font-medium text-foreground"
          >
            Confirm Password
          </Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            disabled={isLoading}
            aria-invalid={Boolean(error)}
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={isLoading}
          className="mt-2 h-10 w-full rounded-md text-sm font-medium"
        >
          {isLoading ? "Please wait..." : "Create Account"}
        </Button>
      </form>

      {/* Divider */}
      <div className="my-5 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground">OR</span>
        <Separator className="flex-1" />
      </div>

      {/* Social Buttons */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          disabled={isLoading}
          onClick={() => handleSocialAuth("google")}
          className="h-10 gap-2 rounded-md bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
        >
          <FcGoogle className="h-4 w-4 shrink-0" />
          Continue with Google
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isLoading}
          onClick={() => handleSocialAuth("github")}
          className="h-10 gap-2 rounded-md bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
        >
          <FaGithub className="h-4 w-4 shrink-0" />
          Continue with GitHub
        </Button>
      </div>
    </>
  );
};

export default SignUpForm;