"use client";

import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { signInSocial, signUp } from "@/lib/actions/auth-actions";
import { syncJwtToken } from "@/lib/auth-client";
import { notifyAuthChanged } from "@/lib/auth-events";

interface SignUpFormProps {
  apiBaseUrl?: string;
}

const getPasswordChecks = (password: string) => {
  const checks = {
    minLength: password.length >= 6,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;
  const isValid = passedCount === 4;

  return { checks, passedCount, isValid };
};

const SignUpForm = ({ apiBaseUrl }: SignUpFormProps) => {
  const router = useRouter();
  const baseUrl = (apiBaseUrl || process.env.NEXT_PUBLIC_API_URL || "").replace(
    /\/+$/,
    "",
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { checks, passedCount, isValid: isPasswordValid } =
    getPasswordChecks(password);
  const progressPercent = (passedCount / 4) * 100;

  const progressLabel =
    passedCount === 0
      ? "Enter a password"
      : passedCount === 1
        ? "Weak"
        : passedCount === 2
          ? "Fair"
          : passedCount === 3
            ? "Good"
            : "Valid & Strong";

  const progressColorClass =
    passedCount <= 1
      ? "bg-destructive"
      : passedCount === 2
        ? "bg-amber-500"
        : passedCount === 3
          ? "bg-sky-500"
          : "bg-emerald-500";

  const handleSocialAuth = async (provider: "google" | "github") => {
    setIsLoading(true);
    setError("");

    try {
      const url = await signInSocial(provider);
      window.location.assign(url);
    } catch (err) {
      const message = `Authentication error: ${
        err instanceof Error ? err.message : "Unknown error"
      }`;
      setError(message);
      toast.error("Login failed.");
      setIsLoading(false);
    }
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

    if (!isPasswordValid) {
      setError(
        "Password must be at least 6 characters and include 1 lowercase letter, 1 uppercase letter, and 1 special character.",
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

    try {
      const res = await signUp({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });

      if (!res.success || !res.user) {
        setError(res.message ?? "User already exists");
        return;
      }

      await syncJwtToken({
        email: res.user.email || trimmedEmail,
        name: res.user.name || trimmedName,
      });

      notifyAuthChanged();

      if (res.message) {
        toast.success(res.message);
      }

      router.replace("/");
      router.refresh();
    } catch (err) {
      console.error("Sign-in error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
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
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 6 chars, Aa, and special char"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
              aria-invalid={Boolean(error)}
              className="h-10 bg-background pr-10 text-sm shadow-none focus-visible:ring-1"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={isLoading}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition hover:text-foreground disabled:opacity-50"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Combined Password Strength & Validation Progress Bar */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">
                Strength &amp; validation:{" "}
                <span className="font-medium text-foreground">
                  {progressLabel}
                </span>
              </span>
              <span className="font-medium text-muted-foreground">
                {passedCount}/4
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
              className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className={`h-full rounded-full transition-all duration-200 ${progressColorClass}`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
              <span
                className={
                  checks.minLength ? "text-emerald-600 dark:text-emerald-400" : ""
                }
              >
                {checks.minLength ? "✓" : "•"} 6+ characters
              </span>
              <span
                className={
                  checks.lowercase ? "text-emerald-600 dark:text-emerald-400" : ""
                }
              >
                {checks.lowercase ? "✓" : "•"} 1 small letter
              </span>
              <span
                className={
                  checks.uppercase ? "text-emerald-600 dark:text-emerald-400" : ""
                }
              >
                {checks.uppercase ? "✓" : "•"} 1 capital letter
              </span>
              <span
                className={
                  checks.special ? "text-emerald-600 dark:text-emerald-400" : ""
                }
              >
                {checks.special ? "✓" : "•"} 1 special char
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="confirmPassword"
            className="text-xs font-medium text-foreground"
          >
            Confirm Password
          </Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={isLoading}
              aria-invalid={Boolean(error)}
              className="h-10 bg-background pr-10 text-sm shadow-none focus-visible:ring-1"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              disabled={isLoading}
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition hover:text-foreground disabled:opacity-50"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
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

      <div className="my-5 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground">OR</span>
        <Separator className="flex-1" />
      </div>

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
