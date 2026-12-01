import * as React from "react";
import { CheckCircle2, Clock, Mail, MapPin, PhoneCall, Send } from "lucide-react";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Textarea,
  useToast,
} from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";

interface ContactFormState {
  fullName: string;
  email: string;
  topic: string;
  propertyRef: string;
  message: string;
}

interface ContactErrors {
  fullName?: string;
  email?: string;
  message?: string;
}

const TOPIC_OPTIONS = [
  { value: "buyer-support", label: "Buyer Enquiry & Tour Assistance" },
  { value: "seller-kyc", label: "Seller Onboarding & KYC Verification" },
  { value: "media-3d", label: "3D GLTF / 360° Media Capture" },
  { value: "privacy-legal", label: "Legal, Privacy & Security" },
] as const;

export function ContactPage() {
  const { pushToast } = useToast();
  const [form, setForm] = React.useState<ContactFormState>({
    fullName: "",
    email: "",
    topic: "buyer-support",
    propertyRef: "",
    message: "",
  });
  const [errors, setErrors] = React.useState<ContactErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const validate = (): ContactErrors => {
    const next: ContactErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = "Please enter your full name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!form.message.trim() || form.message.trim().length < 15) {
      next.message = "Please include at least 15 characters describing your request.";
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      pushToast({
        title: "Inquiry Preview Submitted",
        description: "In Phase 2 preview mode, contact forms validate locally without sending external emails.",
        variant: "success",
      });
    }, 500);
  };

  return (
    <SiteLayout>
      <section className="bg-navy py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <Badge variant="gold" className="border-gold/40 bg-navy-secondary text-gold">
              Contact EstatesConnect
            </Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Speak With Our Verification &amp; Marketplace Team
            </h1>
            <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
              Have questions about seller verification, 3D/360° media specs, or scheduling a private
              property walkthrough? Send us a message below.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <Card className="p-6">
              <CardContent className="space-y-5 p-0">
                <h2 className="font-display text-lg font-bold text-[#172033]">
                  Support Channels (Placeholder Directory)
                </h2>
                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 text-gold-dark" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172033]">Marketplace Support</p>
                      <p className="text-[#64748B]">support@estatesconnect.example</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <PhoneCall className="mt-0.5 h-4 w-4 text-gold-dark" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172033]">Concierge Desk</p>
                      <p className="text-[#64748B]">+1 (555) 014-8920 (Demo Line)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 text-gold-dark" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172033]">Operating Hours</p>
                      <p className="text-[#64748B]">Monday – Saturday, 8:00 AM – 7:00 PM PST</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 text-gold-dark" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172033]">Headquarters</p>
                      <p className="text-[#64748B]">San Francisco, CA • Remote-First Engineering</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-gold/30 bg-gold-soft/60 p-6">
              <CardContent className="space-y-2 p-0">
                <p className="font-display text-sm font-bold text-navy">
                  Do Not Share Confidential Deed Files Here
                </p>
                <p className="text-xs leading-relaxed text-[#64748B]">
                  For your security, sensitive title deeds and KYC proofs must only be uploaded inside
                  the authenticated Seller Dashboard KYC vault backed by private storage.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card>
              <CardHeader>
                <CardTitle>Send a Message</CardTitle>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="space-y-4 rounded-xl border border-green-200 bg-green-50/70 p-6 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-[#16A34A]">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#172033]">
                      Message Validated (Preview Mode)
                    </h3>
                    <p className="mx-auto max-w-md text-sm text-[#64748B]">
                      Thank you, <strong>{form.fullName}</strong>. Your inquiry has been validated in
                      Phase 2 frontend preview mode. Live ticket routing connects in later backend phases.
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({
                          fullName: "",
                          email: "",
                          topic: "buyer-support",
                          propertyRef: "",
                          message: "",
                        });
                      }}
                    >
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Full Name"
                        placeholder="Alex Mercer"
                        value={form.fullName}
                        onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                        error={errors.fullName}
                        required
                      />
                      <Input
                        label="Email Address"
                        type="email"
                        placeholder="alex@example.com"
                        value={form.email}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                        error={errors.email}
                        required
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Select
                        label="Inquiry Topic"
                        options={TOPIC_OPTIONS}
                        value={form.topic}
                        onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value }))}
                      />
                      <Input
                        label="Property ID / Reference (Optional)"
                        placeholder="e.g. prop-1"
                        value={form.propertyRef}
                        onChange={(e) => setForm((p) => ({ ...p, propertyRef: e.target.value }))}
                      />
                    </div>

                    <Textarea
                      label="Message"
                      placeholder="Tell us how our team can help..."
                      value={form.message}
                      onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                      error={errors.message}
                      required
                    />

                    <div className="flex items-center justify-between gap-4 pt-2">
                      <p className="text-xs text-[#64748B]">
                        Mock visual preview — no private data transmitted.
                      </p>
                      <Button type="submit" isLoading={isSubmitting}>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Submit Message</span>
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
