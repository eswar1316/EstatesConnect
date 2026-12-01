import * as React from "react";
import { SignUp } from "@clerk/clerk-react";
import { PUBLIC_REGISTRATION_ROLES, type PublicRegistrationRole } from "@estatesconnect/shared";
import { ArrowRight, KeyRound, Mail, User } from "lucide-react";

import { Button, Card, CardContent, CardHeader, CardTitle, Input, useToast } from "@/components";
import { CLERK_APPEARANCE, ClerkAuthShell } from "@/components/auth/ClerkAuthShell";
import { isClerkConfigured } from "@/config/env";
import { Link, useRouter } from "@/router/RouterContext";
import { cn } from "@/lib/utils";

export function SignUpPage() {
  const { navigate } = useRouter();
  const { pushToast } = useToast();

  const [role, setRole] = React.useState<PublicRegistrationRole>("buyer");
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});

  const handlePreviewSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: { fullName?: string; email?: string; password?: string } = {};
    if (fullName.trim().length < 2) {
      next.fullName = "Enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (password.length < 8) {
      next.password = "Password must be at least 8 characters (enforced by Clerk).";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    pushToast({
      title: "Clerk Sign-Up Preview Validated",
      description: `Selected public role "${role}". Redirecting to Clerk Email Verification UI preview.`,
      variant: "success",
    });
    navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`);
  };

  return (
    <ClerkAuthShell
      title="Create your EstatesConnect account"
      subtitle="Register as a Buyer or Seller via Clerk and complete email verification to unlock direct messaging and listings."
      footer={
        <span>
          Already have an account?{" "}
          <Link to="/sign-in" className="font-semibold text-navy hover:underline">
            Sign in
          </Link>
        </span>
      }
    >
      {isClerkConfigured() ? (
        <div className="flex justify-center">
          <SignUp
            routing="path"
            path="/sign-up"
            signInUrl="/sign-in"
            appearance={CLERK_APPEARANCE}
          />
        </div>
      ) : (
        <Card className="p-2 shadow-ec-md">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Create your account</CardTitle>
            <p className="text-xs text-[#64748B]">
              Clerk-compatible registration • Public roles: Buyer or Seller
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                I am joining as
              </p>
              <div className="grid grid-cols-2 gap-2">
                {PUBLIC_REGISTRATION_ROLES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={role === item}
                    onClick={() => setRole(item)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-sm font-semibold capitalize transition-colors",
                      role === item
                        ? "border-navy bg-navy text-white"
                        : "border-slate-200 bg-white text-[#64748B] hover:border-slate-300",
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handlePreviewSubmit} noValidate className="space-y-3.5">
              <Input
                label="Full name"
                placeholder="Alex Mercer"
                leftIcon={<User className="h-4 w-4" />}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                error={errors.fullName}
                required
              />
              <Input
                label="Email address"
                type="email"
                placeholder="alex@example.com"
                leftIcon={<Mail className="h-4 w-4" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="Minimum 8 characters"
                leftIcon={<KeyRound className="h-4 w-4" />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                required
              />

              <Button type="submit" variant="gold" className="w-full">
                <span>Continue to Verification</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </ClerkAuthShell>
  );
}
