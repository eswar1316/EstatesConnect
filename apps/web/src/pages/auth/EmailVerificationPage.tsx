import * as React from "react";
import { SignUp } from "@clerk/clerk-react";
import { CheckCircle2, MailCheck, RefreshCw } from "lucide-react";

import { Button, Card, CardContent, CardHeader, CardTitle, Input, useToast } from "@/components";
import { CLERK_APPEARANCE, ClerkAuthShell } from "@/components/auth/ClerkAuthShell";
import { isClerkConfigured } from "@/config/env";
import { Link, useRouter } from "@/router/RouterContext";

export function EmailVerificationPage() {
  const { searchParams } = useRouter();
  const { pushToast } = useToast();

  const initialEmail = searchParams.get("email") ?? "alex@example.com";
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | undefined>(undefined);
  const [verifiedPreview, setVerifiedPreview] = React.useState(false);

  const handleVerify = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit numeric verification code issued by Clerk.");
      return;
    }
    setError(undefined);
    setVerifiedPreview(true);
    pushToast({
      title: "Verification UI Validated",
      description: "Live email OTP verification is executed by Clerk when configured.",
      variant: "success",
    });
  };

  return (
    <ClerkAuthShell
      title="Verify your email address"
      subtitle="Clerk sends a one-time 6-digit verification code to confirm ownership of your email before issuing a session."
      footer={
        <span>
          Need to use a different email?{" "}
          <Link to="/sign-up" className="font-semibold text-navy hover:underline">
            Return to Sign Up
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
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy">
              <MailCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">Check your inbox</CardTitle>
            <p className="text-xs text-[#64748B]">
              Enter the 6-digit Clerk verification code sent to{" "}
              <strong className="text-[#172033]">{initialEmail}</strong>
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {verifiedPreview ? (
              <div className="space-y-3 rounded-xl border border-green-200 bg-green-50/70 p-5 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#16A34A]" aria-hidden="true" />
                <p className="font-display text-base font-bold text-[#172033]">
                  OTP Format Validated (Preview Mode)
                </p>
                <p className="text-xs text-[#64748B]">
                  In production, Clerk completes verification and signs your session JWT automatically.
                </p>
                <Button variant="outline" size="sm" onClick={() => setVerifiedPreview(false)}>
                  Reset Preview
                </Button>
              </div>
            ) : (
              <form onSubmit={handleVerify} noValidate className="space-y-4">
                <Input
                  label="6-Digit Verification Code"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  error={error}
                  className="text-center font-display text-lg tracking-[0.35em]"
                  required
                />

                <Button type="submit" className="w-full">
                  Verify Email
                </Button>

                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      title: "Resend Code (Clerk Preview)",
                      description: "Clerk handles code resend cooldowns in production.",
                    })
                  }
                  className="flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-navy hover:underline"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Didn&apos;t receive a code? Resend</span>
                </button>
              </form>
            )}
          </CardContent>
        </Card>
      )}
    </ClerkAuthShell>
  );
}
