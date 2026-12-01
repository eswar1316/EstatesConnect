import * as React from "react";
import { SignIn } from "@clerk/clerk-react";
import { CheckCircle2, KeyRound, Mail } from "lucide-react";

import { Button, Card, CardContent, CardHeader, CardTitle, Input, useToast } from "@/components";
import { CLERK_APPEARANCE, ClerkAuthShell } from "@/components/auth/ClerkAuthShell";
import { isClerkConfigured } from "@/config/env";
import { Link } from "@/router/RouterContext";

export function ForgotPasswordPage() {
  const { pushToast } = useToast();

  const [step, setStep] = React.useState<"request" | "reset" | "done">("request");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [error, setError] = React.useState<string | undefined>(undefined);

  const handleRequestReset = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid account email address.");
      return;
    }
    setError(undefined);
    setStep("reset");
    pushToast({
      title: "Recovery Step Preview",
      description: "Clerk emails a 6-digit password reset code when live keys are configured.",
    });
  };

  const handleConfirmReset = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim()) || newPassword.length < 8) {
      setError("Provide a 6-digit code and a new password of at least 8 characters.");
      return;
    }
    setError(undefined);
    setStep("done");
    pushToast({
      title: "Password Reset UI Validated",
      description: "No custom password storage is used; Clerk manages credentials.",
      variant: "success",
    });
  };

  return (
    <ClerkAuthShell
      title="Reset your password"
      subtitle="Recover access to your EstatesConnect account using Clerk's verified email recovery flow."
      footer={
        <span>
          Remembered your password?{" "}
          <Link to="/sign-in" className="font-semibold text-navy hover:underline">
            Back to Sign In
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
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">
              {step === "request"
                ? "Forgot your password?"
                : step === "reset"
                  ? "Enter reset code & new password"
                  : "Recovery Flow Validated"}
            </CardTitle>
            <p className="text-xs text-[#64748B]">
              Clerk-compatible password recovery workflow
            </p>
          </CardHeader>
          <CardContent>
            {step === "request" ? (
              <form onSubmit={handleRequestReset} noValidate className="space-y-4">
                <Input
                  label="Account Email"
                  type="email"
                  placeholder="name@example.com"
                  leftIcon={<Mail className="h-4 w-4" />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={error}
                  required
                />
                <Button type="submit" className="w-full">
                  Send Reset Code
                </Button>
              </form>
            ) : step === "reset" ? (
              <form onSubmit={handleConfirmReset} noValidate className="space-y-4">
                <Input
                  label="6-Digit Recovery Code"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
                <Input
                  label="New Password"
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  error={error}
                  required
                />
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setStep("request")}>
                    Back
                  </Button>
                  <Button type="submit" className="flex-1">
                    Update Password
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 rounded-xl border border-green-200 bg-green-50/70 p-5 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#16A34A]" aria-hidden="true" />
                <p className="font-display text-base font-bold text-[#172033]">
                  Reset Validated (Preview Mode)
                </p>
                <p className="text-xs text-[#64748B]">
                  Configure Clerk keys to perform live credential updates.
                </p>
                <Button variant="outline" size="sm" onClick={() => setStep("request")}>
                  Restart Preview
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </ClerkAuthShell>
  );
}
