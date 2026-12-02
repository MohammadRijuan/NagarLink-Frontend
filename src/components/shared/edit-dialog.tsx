"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { FoundationDialog } from "@/components/ui/dialog";

export function EditDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  submitLabel = "Save",
  pending = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  onSubmit?: () => void;
  submitLabel?: string;
  pending?: boolean;
}) {
  return (
    <FoundationDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      footer={
        <>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            Cancel
          </Button>
          {onSubmit ? (
            <Button type="button" onClick={onSubmit} disabled={pending}>
              {pending ? "Saving..." : submitLabel}
            </Button>
          ) : null}
        </>
      }
    >
      {children}
    </FoundationDialog>
  );
}
