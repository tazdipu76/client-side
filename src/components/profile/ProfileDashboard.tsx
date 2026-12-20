"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookMarked,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Layers,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  authClient,
  authFetch,
  clearStoredToken,
  syncJwtToken,
} from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { ProfileUser } from "@/types/userType";

interface BorrowItem {
  _id: string;
  bookId: string;
  bookTitle: string;
  bookImage?: string;
  userEmail: string;
  borrowDate: string;
  returnDate: string;
}

interface AddedBookItem {
  _id: string;
  title: string;
  author: string;
  category: string;
  image?: string;
  totalCopies?: number;
  availableCopies?: number;
  addedDate?: string;
}

export interface ProfileDashboardProps {
  user: ProfileUser | null;
}


type ActiveTab = "overview" | "borrows" | "books" | "account";

export default function ProfileDashboard({user}:ProfileDashboardProps) {
  // const { data: session } = authClient.useSession();
  // const user = session?.user;


  const userEmail = useMemo(
    () => (user?.email || "").trim().toLowerCase(),
    [user?.email]
  );
  const userName = user?.name?.trim() || "Reader";

  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [borrows, setBorrows] = useState<BorrowItem[]>([]);
  const [addedBooks, setAddedBooks] = useState<AddedBookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [returningId, setReturningId] = useState<string | null>(null);
  const [hasJwtToken, setHasJwtToken] = useState(false);

  const loadDashboardData = useCallback(async () => {
    if (!userEmail) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      await syncJwtToken({ email: userEmail, name: userName });
      setHasJwtToken(Boolean(localStorage.getItem("booknook_jwt")));

      const [borrowsRes, booksRes] = await Promise.all([
        authFetch(`/borrows?email=${encodeURIComponent(userEmail)}`),
        authFetch(`/books?email=${encodeURIComponent(userEmail)}`),
      ]);

      if (borrowsRes.ok) {
        const borrowsData = await borrowsRes.json();
        setBorrows(Array.isArray(borrowsData) ? borrowsData : []);
      }

      if (booksRes.ok) {
        const booksData = await booksRes.json();
        setAddedBooks(Array.isArray(booksData) ? booksData : []);
      }
    } catch (err) {
      console.error("Profile dashboard fetch error:", err);
      toast.error("Could not sync all profile activity.");
    } finally {
      setLoading(false);
    }
  }, [userEmail, userName]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleReturnBook = async (item: BorrowItem) => {
    try {
      setReturningId(item._id);
      if (userEmail) {
        await syncJwtToken({ email: userEmail, name: userName });
      }

      const res = await authFetch(`/borrows/${item._id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.message || "Failed to return book.");
      }

      setBorrows((prev) => prev.filter((b) => b._id !== item._id));
      toast.success(`Returned "${item.bookTitle}"`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to return book."
      );
    } finally {
      setReturningId(null);
    }
  };

  const handleRefreshJwt = async () => {
    if (!userEmail) return;
    try {
      await syncJwtToken({ email: userEmail, name: userName });
      setHasJwtToken(Boolean(localStorage.getItem("booknook_jwt")));
      toast.success("JWT session token refreshed.");
    } catch {
      toast.error("Failed to refresh JWT token.");
    }
  };

  const handleCopyEmail = async () => {
    if (!userEmail) return;
    await navigator.clipboard.writeText(userEmail);
    toast.success("Email copied to clipboard.");
  };

  const handleSignOut = async () => {
    clearStoredToken();
    await authClient.signOut();
    toast.success("Signed out successfully.");
  };

  const totalAvailableStock = useMemo(
    () =>
      addedBooks.reduce(
        (sum, book) => sum + (book.availableCopies ?? book.totalCopies ?? 0),
        0
      ),
    [addedBooks]
  );

  const initials = useMemo(() => {
    return userName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  }, [userName]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      {/* Top Profile Banner */}
      <Card className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        <div className="h-24 w-full bg-gradient-to-r from-primary/15 via-primary/5 to-muted" />
        <CardContent className="-mt-10 flex flex-col justify-between gap-6 px-6 pb-6 md:flex-row md:items-end">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            {user?.image ? (
              <img
                src={user.image}
                alt={userName}
                className="h-20 w-20 rounded-2xl border-4 border-background object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-background bg-primary text-xl font-bold text-primary-foreground shadow-sm">
                {initials || <UserIcon className="h-8 w-8" />}
              </div>
            )}

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {userName}
                </h1>
               <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                  Reader Member
                </span>
                {hasJwtToken && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    JWT Active
                  </span>
                )}
                
              </div>

              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4 text-primary" />
                <span>{userEmail || "No email available"}</span>
                {userEmail && (
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email"
                    className="inline-flex items-center rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/add-book"
              className={cn(
                buttonVariants({ variant: "default" }),
                "gap-1.5 rounded-full px-5 font-semibold"
              )}
            >
              <Plus className="h-4 w-4" />
              <span>Add Book</span>
            </Link>

            <Button
              type="button"
              variant="outline"
              onClick={handleSignOut}
              className="gap-1.5 rounded-full px-4 font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* KPI Summary Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="rounded-2xl border bg-card shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Currently Borrowed
            </CardTitle>
            <BookMarked className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight text-foreground">
              {loading ? "—" : borrows.length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Active books checked out under your account
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border bg-card shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Books Contributed
            </CardTitle>
            <BookOpen className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight text-foreground">
              {loading ? "—" : addedBooks.length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Titles added by you to BookNook
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border bg-card shadow-2xs sm:col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Available Copies in Shelf
            </CardTitle>
            <Layers className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight text-foreground">
              {loading ? "—" : totalAvailableStock}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Ready to borrow across your added titles
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b pb-3">
        {(
          [
            { id: "overview", label: "Overview" },
            { id: "borrows", label: `Borrowed Books (${borrows.length})` },
            { id: "books", label: `My Added Books (${addedBooks.length})` },
            { id: "account", label: "Account & Session" },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition",
                isActive
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {loading ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Loading your dashboard activity...
            </p>
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === "overview" && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card className="rounded-2xl border bg-card shadow-2xs">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Recent Borrows</CardTitle>
                      <CardDescription>
                        Your latest borrowed books and due dates
                      </CardDescription>
                    </div>
                    <Link
                      href="/my-borrows"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <span>View all</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {borrows.length === 0 ? (
                      <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                        You haven&apos;t borrowed any books yet.
                      </p>
                    ) : (
                      borrows.slice(0, 3).map((item) => (
                        <div
                          key={item._id}
                          className="flex items-center justify-between gap-3 rounded-xl border bg-background/60 p-3"
                        >
                          <div className="min-w-0">
                            <Link
                              href={`/books/${item.bookId}`}
                              className="line-clamp-1 text-sm font-semibold hover:text-primary"
                            >
                              {item.bookTitle}
                            </Link>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              Return by {item.returnDate}
                            </p>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={returningId === item._id}
                            onClick={() => handleReturnBook(item)}
                            className="shrink-0 rounded-full text-xs"
                          >
                            {returningId === item._id ? "Returning..." : "Return"}
                          </Button>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card className="rounded-2xl border bg-card shadow-2xs">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Recently Added Books</CardTitle>
                      <CardDescription>
                        Books you published to the library
                      </CardDescription>
                    </div>
                    <Link
                      href="/my-books"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <span>Manage books</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {addedBooks.length === 0 ? (
                      <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                        No books added yet. Click &ldquo;Add Book&rdquo; to
                        contribute one.
                      </p>
                    ) : (
                      addedBooks.slice(0, 3).map((book) => (
                        <div
                          key={book._id}
                          className="flex items-center justify-between gap-3 rounded-xl border bg-background/60 p-3"
                        >
                          <div className="min-w-0">
                            <Link
                              href={`/books/${book._id}`}
                              className="line-clamp-1 text-sm font-semibold hover:text-primary"
                            >
                              {book.title}
                            </Link>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {book.author} • {book.category}
                            </p>
                          </div>
                         <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
  {book.availableCopies ?? book.totalCopies ?? 0} left
</span>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* BORROWS TAB */}
            {activeTab === "borrows" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {borrows.length === 0 ? (
                  <Card className="col-span-full rounded-2xl p-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      No active borrowed books found.
                    </p>
                    <Link
                      href="/books"
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "mt-4 rounded-full"
                      )}
                    >
                      Browse Catalog
                    </Link>
                  </Card>
                ) : (
                  borrows.map((item) => (
                    <Card
                      key={item._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-4">
                        {item.bookImage ? (
                          <img
                            src={item.bookImage}
                            alt={item.bookTitle}
                            className="h-16 w-12 shrink-0 rounded-lg border object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg border bg-muted">
                            <BookMarked className="h-5 w-5 text-primary" />
                          </div>
                        )}
                        <div>
                          <Link
                            href={`/books/${item.bookId}`}
                            className="font-semibold hover:text-primary"
                          >
                            {item.bookTitle}
                          </Link>
                          <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-primary" />
                              Borrowed: {item.borrowDate}
                            </span>
                            <span>Due: {item.returnDate}</span>
                          </div>
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        disabled={returningId === item._id}
                        onClick={() => handleReturnBook(item)}
                        className="gap-1.5 rounded-full"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>
                          {returningId === item._id ? "Returning..." : "Return"}
                        </span>
                      </Button>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* ADDED BOOKS TAB */}
            {activeTab === "books" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {addedBooks.length === 0 ? (
                  <Card className="col-span-full rounded-2xl p-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      You haven&apos;t added any books yet.
                    </p>
                    <Link
                      href="/add-book"
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "mt-4 rounded-full"
                      )}
                    >
                      Add Your First Book
                    </Link>
                  </Card>
                ) : (
                  addedBooks.map((book) => (
                    <Card key={book._id} className="flex flex-col justify-between rounded-2xl p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                         <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium text-foreground">
  {book.category}
</span>
                          <span className="text-xs font-medium text-muted-foreground">
                            {book.availableCopies ?? book.totalCopies ?? 0}/
                            {book.totalCopies ?? 0} available
                          </span>
                        </div>
                        <h3 className="mt-3 line-clamp-1 text-base font-bold">
                          {book.title}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {book.author}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs">
                        <span className="text-muted-foreground">
                          Added: {book.addedDate || "Recently"}
                        </span>
                        <Link
                          href={`/books/${book._id}`}
                          className="font-semibold text-primary hover:underline"
                        >
                          Details →
                        </Link>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* ACCOUNT & SESSION TAB */}
            {activeTab === "account" && (
              <Card className="max-w-2xl rounded-2xl border bg-card shadow-2xs">
                <CardHeader>
                  <CardTitle className="text-lg">Account & Security</CardTitle>
                  <CardDescription>
                    Manage your BetterAuth session and Express API JWT token
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border p-3.5">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Full Name
                      </p>
                      <p className="text-sm font-semibold">{userName}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border p-3.5">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Email Address
                      </p>
                      <p className="text-sm font-semibold">{userEmail || "—"}</p>
                    </div>
                    {user?.emailVerified && (
                     <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
  Verified
</span>
                    )}
                  </div>

                  <Separator />

                  <div className="flex flex-col justify-between gap-3 rounded-xl bg-muted/40 p-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <KeyRound className="mt-0.5 h-4 w-4 text-primary" />
                      <div>
                        <p className="text-sm font-semibold">API JWT Token</p>
                        <p className="text-xs text-muted-foreground">
                          Used to authorize protected `/books` and `/borrows` requests.
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleRefreshJwt}
                      className="shrink-0 rounded-full"
                    >
                      Refresh Token
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}