"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { ZodType } from "zod";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSubmitStaffApplication } from "@/hooks/use-staff-application";
import { useAuth } from "@/providers/auth-provider";
import { staffApplicationSchema } from "@/validations/staff-application";

const defaultValues = {
  experience: "",
  experienceDetails: "",
  division: "",
  district: "",
  address: "",
  postalCode: "",
};

function firstIssue(schema: ZodType, value: string) {
  const result = schema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

export function ProviderApplicationSection() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const mutation = useSubmitStaffApplication();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");

  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      setServerError("");
      const parsed = staffApplicationSchema.safeParse(value);
      if (!parsed.success) {
        setServerError(parsed.error.issues[0]?.message ?? "Check the form.");
        return;
      }

      try {
        await mutation.mutateAsync(parsed.data);
        setSubmitted(true);
        toast.success("Your service-provider application was submitted.");
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Your application could not be submitted.";
        setServerError(message);
        toast.error(message);
      }
    },
  });

  return (
    <section
      id="become-a-provider"
      className="scroll-mt-20 bg-primary text-white"
      aria-labelledby="provider-heading"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
        <div className="flex flex-col justify-center" data-aos="fade-up">
          <p className="text-sm font-semibold text-sand">For skilled people</p>
          <h2
            id="provider-heading"
            className="mt-3 font-heading text-3xl font-semibold leading-tight sm:text-4xl"
          >
            Put your skills to work.
          </h2>
          <p className="mt-5 max-w-lg leading-7 text-white/80">
            Join NagarLink to connect with people looking for services. Eligible
            providers can receive work invitations, respond with a quotation,
            and take on assignments that fit their skills.
          </p>
          <ul className="mt-7 space-y-3 text-sm text-white/90">
            <li className="flex gap-3">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sand" />
              Hear about relevant work invitations.
            </li>
            <li className="flex gap-3">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sand" />
              Respond to opportunities and submit quotations.
            </li>
            <li className="flex gap-3">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sand" />
              Complete assigned work and earn from your skills.
            </li>
          </ul>
          <p className="mt-6 max-w-lg text-sm leading-6 text-white/65">
            Work invitations and earnings are not guaranteed. Applications are
            reviewed before staff access is granted.
          </p>
        </div>

        <div
          className="rounded-3xl bg-background p-5 text-foreground shadow-xl shadow-black/10 sm:p-8"
          data-aos="fade-up"
        >
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Join the provider network
            </p>
            <h3 className="mt-2 font-heading text-2xl font-semibold">
              Apply as a service provider
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Tell us about your experience and where you work. All fields are
              required for the application.
            </p>
          </div>

          {isLoading ? (
            <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
              Checking your account...
            </p>
          ) : !isAuthenticated ? (
            <div className="rounded-2xl border border-border bg-surface p-5">
              <p className="text-sm leading-6 text-muted-foreground">
                Create a NagarLink account first. After email verification,
                you’ll return here to submit your application.
              </p>
              <Link
                href={`/register?returnTo=${encodeURIComponent("/#become-a-provider")}`}
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                Create an account
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : user?.role !== "CITIZEN" ? (
            <p className="rounded-xl border border-border bg-surface p-4 text-sm leading-6 text-muted-foreground">
              Staff applications are submitted from a CITIZEN account. Your
              current role does not have permission to submit this application.
            </p>
          ) : submitted ? (
            <output
              className="flex gap-3 rounded-2xl border border-success/25 bg-success/5 p-5"
              aria-live="polite"
            >
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
              <div>
                <p className="font-semibold">Application received</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  An administrator reviews provider applications. Submission
                  does not guarantee approval or work opportunities.
                </p>
              </div>
            </output>
          ) : (
            <form
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                void form.handleSubmit();
              }}
            >
              {serverError ? (
                <p
                  className="sm:col-span-2 rounded-xl border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive"
                  role="alert"
                >
                  {serverError}
                </p>
              ) : null}
              <form.Field
                name="experience"
                validators={{
                  onBlur: ({ value }) =>
                    firstIssue(staffApplicationSchema.shape.experience, value),
                }}
              >
                {(field) => (
                  <FormField
                    label="Years of experience"
                    htmlFor="provider-experience"
                    error={field.state.meta.errors[0]?.toString()}
                  >
                    <Input
                      id="provider-experience"
                      type="number"
                      min="0"
                      max="80"
                      step="1"
                      inputMode="numeric"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </FormField>
                )}
              </form.Field>
              <form.Field
                name="experienceDetails"
                validators={{
                  onBlur: ({ value }) =>
                    firstIssue(
                      staffApplicationSchema.shape.experienceDetails,
                      value,
                    ),
                }}
              >
                {(field) => (
                  <FormField
                    label="Relevant skills or experience"
                    htmlFor="provider-experience-details"
                    error={field.state.meta.errors[0]?.toString()}
                  >
                    <Textarea
                      id="provider-experience-details"
                      rows={3}
                      maxLength={5000}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </FormField>
                )}
              </form.Field>
              <form.Field
                name="division"
                validators={{
                  onBlur: ({ value }) =>
                    firstIssue(staffApplicationSchema.shape.division, value),
                }}
              >
                {(field) => (
                  <FormField
                    label="Division"
                    htmlFor="provider-division"
                    error={field.state.meta.errors[0]?.toString()}
                  >
                    <Input
                      id="provider-division"
                      autoComplete="address-level1"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </FormField>
                )}
              </form.Field>
              <form.Field
                name="district"
                validators={{
                  onBlur: ({ value }) =>
                    firstIssue(staffApplicationSchema.shape.district, value),
                }}
              >
                {(field) => (
                  <FormField
                    label="District"
                    htmlFor="provider-district"
                    error={field.state.meta.errors[0]?.toString()}
                  >
                    <Input
                      id="provider-district"
                      autoComplete="address-level2"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </FormField>
                )}
              </form.Field>
              <form.Field
                name="address"
                validators={{
                  onBlur: ({ value }) =>
                    firstIssue(staffApplicationSchema.shape.address, value),
                }}
              >
                {(field) => (
                  <FormField
                    label="Street address"
                    htmlFor="provider-address"
                    error={field.state.meta.errors[0]?.toString()}
                    className="sm:col-span-2"
                  >
                    <Textarea
                      id="provider-address"
                      autoComplete="street-address"
                      rows={2}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </FormField>
                )}
              </form.Field>
              <form.Field
                name="postalCode"
                validators={{
                  onBlur: ({ value }) =>
                    firstIssue(staffApplicationSchema.shape.postalCode, value),
                }}
              >
                {(field) => (
                  <FormField
                    label="Postal code"
                    htmlFor="provider-postal-code"
                    error={field.state.meta.errors[0]?.toString()}
                  >
                    <Input
                      id="provider-postal-code"
                      autoComplete="postal-code"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </FormField>
                )}
              </form.Field>
              <div className="sm:col-span-2">
                <Button
                  className="w-full rounded-full"
                  type="submit"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? "Submitting..." : "Submit application"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
