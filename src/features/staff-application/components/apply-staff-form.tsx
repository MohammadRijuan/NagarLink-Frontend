"use client";

import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import { useCreateStaffApplication } from "../hooks/use-staff-application";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Your application could not be submitted. Please try again.";
}

export function ApplyStaffForm() {
  const createApplication = useCreateStaffApplication();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const form = useForm({
    defaultValues: {
      experience: "",
      experienceDetails: "",
      division: "",
      district: "",
      address: "",
      postalCode: "",
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const experience = Number(value.experience);
      if (
        !value.experienceDetails.trim() ||
        !value.division.trim() ||
        !value.district.trim() ||
        !value.address.trim() ||
        !value.postalCode.trim()
      ) {
        setServerError("Please fill in every field.");
        return;
      }
      if (!Number.isFinite(experience) || experience < 0 || experience > 80) {
        setServerError("Enter a valid number of years of experience.");
        return;
      }
      try {
        await createApplication.mutateAsync({
          ...value,
          experience,
        });
        setSubmitted(true);
        toast.success("Application submitted.");
      } catch (error) {
        if (
          error instanceof ApiError &&
          error.statusCode === 409 &&
          error.message.toLowerCase().includes("already submitted")
        ) {
          setSubmitted(true);
          return;
        }
        setServerError(errorMessage(error));
        toast.error(errorMessage(error));
      }
    },
  });

  if (submitted) {
    return (
      <p className="border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
        Your application has been submitted. An administrator will review it and
        you&apos;ll be able to accept service invitations once approved.
      </p>
    );
  }

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="experience">
        {(field) => (
          <FormField id="experience" label="Years of relevant experience">
            <Input
              id="experience"
              inputMode="numeric"
              min="0"
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              required
              type="number"
              value={field.state.value}
            />
          </FormField>
        )}
      </form.Field>

      <form.Field name="experienceDetails">
        {(field) => (
          <FormField
            id="experienceDetails"
            label="Describe your relevant experience"
          >
            <textarea
              className="min-h-28 w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus-visible:border-primary"
              id="experienceDetails"
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              required
              value={field.state.value}
            />
          </FormField>
        )}
      </form.Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <form.Field name="division">
          {(field) => (
            <FormField id="division" label="Division">
              <Input
                id="division"
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                required
                value={field.state.value}
              />
            </FormField>
          )}
        </form.Field>
        <form.Field name="district">
          {(field) => (
            <FormField id="district" label="District">
              <Input
                id="district"
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                required
                value={field.state.value}
              />
            </FormField>
          )}
        </form.Field>
      </div>

      <form.Field name="address">
        {(field) => (
          <FormField id="address" label="Address">
            <Input
              id="address"
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              required
              value={field.state.value}
            />
          </FormField>
        )}
      </form.Field>

      <form.Field name="postalCode">
        {(field) => (
          <FormField id="postalCode" label="Postal code">
            <Input
              id="postalCode"
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              required
              value={field.state.value}
            />
          </FormField>
        )}
      </form.Field>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button
            disabled={isSubmitting || createApplication.isPending}
            type="submit"
          >
            {isSubmitting || createApplication.isPending
              ? "Submitting…"
              : "Submit application"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
