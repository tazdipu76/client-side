import type { Metadata } from "next";
import LoginForm from "@/components/auth/loginForm";
import { Loader2 } from "lucide-react";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "BookNook | Login",
};

const LoginPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
};

export default LoginPage;
