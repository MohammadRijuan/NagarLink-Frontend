import type { ReactNode } from "react";

interface FormFieldProps {
  children: ReactNode;
  error?: string;
  hint?: string;
  id: string;
  label: string;
}

export function FormField({
  children,
  error,
  hint,
  id,
  label,
}: FormFieldProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && (
        <p className="text-sm leading-5 text-foreground-secondary">{hint}</p>
      )}
      {error && (
        <p
          className="text-sm leading-5 text-danger"
          id={`${id}-error`}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
