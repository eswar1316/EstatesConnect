import * as React from "react";
import { SignIn } from "@clerk/clerk-react";
import { ArrowRight, KeyRound, Mail } from "lucide-react";

import { Button, Card, CardContent, CardHeader, CardTitle, Input, useToast } from "@/components";
import { CLERK_APPEARANCE, ClerkAuthShell } from "@/components/auth/ClerkAuthShell";
import { isClerkConfigured } from "@/config/env";
import { Link } from "@/router/RouterContext";

export function SignInPage() {
  const { pushToast } = useToast();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({});

  const handlePreviewSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: { email?: string; password?: string } = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!password.trim()) {
      next.password = "Enter your password to continue.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    pushToast({
      title: "Clerk Authentication Required",
      description:
        "No fake login is performed. Set VITE_CLERK_PUBLISHABLE_KEY to sign in with Clerk.",
      variant: "warning",
    });
  };

  return (
    <ClerkAuthShell
      title="Sign in to EstatesConnect"
      subtitle="Access your Buyer or Seller workspace, saved 3D tours, and verified messages."
      footer={
        <span>
          New to EstatesConnect?{" "}
          <Link to="/sign-up" className="font-semibold text-navy hover:underline">
            Create an account
          </Link>
        </span>
      }
    >
      {isClerkConfigured() ? (
        <div className="flex justify-center">
          <SignIn
            routing="path"
            path="/sign-in"
            signUpUrl="/sign-up"
            appearance={CLERK_APPEARANCE}
          />
        </div>
      ) : (
        <Card className="p-2 shadow-ec-md">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Sign in to your account</CardTitle>
            <p className="text-xs text-[#64748B]">
              Clerk-compatible sign-in interface (Secured by Clerk)
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  pushToast({
                    title: "Clerk OAuth Provider",
                    description: "Google SSO activates automatically when Clerk keys are configured.",
                  })
                }
              >
                Continue with Google
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  pushToast({
                    title: "Clerk OAuth Provider",
                    description: "Apple SSO activates automatically when Clerk keys are configured.",
                  })
                }
              >
                Continue with Apple
              </Button>
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="mx-3 text-[11px] font-medium uppercase text-[#94A3B8]">or</span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <form onSubmit={handlePreviewSubmit} noValidate className="space-y-3.5">
              <Input
                label="Email address"
                type="email"
                placeholder="name@example.com"
                leftIcon={<Mail className="h-4 w-4" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="Enter your password"
                leftIcon={<KeyRound className="h-4 w-4" />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                required
              />

              <div className="flex items-center justify-between text-xs">
                <Link to="/verify-email" className="font-medium text-[#64748B] hover:text-navy">
                  Verify email code
                </Link>
                <Link to="/forgot-password" className="font-semibold text-navy hover:underline">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" className="w-full">
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </ClerkAuthShell>
  );
}
