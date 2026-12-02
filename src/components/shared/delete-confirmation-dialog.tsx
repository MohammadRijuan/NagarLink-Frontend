"use client";

import { Button } from "@/components/ui/button";
import { FoundationDialog } from "@/components/ui/dialog";

export function DeleteConfirmationDialog({
  open,
  onOpenChange,
  recordName,
  description,
  onConfirm,
  pending = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recordName: string;
  description?: string;
  onConfirm: () => void;
  pending?: boolean;
}) {
  return (
    <FoundationDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete ${recordName}?`}
      description={
        description ??
        "This action is permanent and cannot be undone. Confirm only if you intend to delete this record."
      }
      footer={
        <>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={pending}>
            {pending ? "Deleting..." : "Delete"}
          </Button>
        </>
      }
    >
      <p className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
        Confirm permanent deletion of <strong>{recordName}</strong>.
      </p>
    </FoundationDialog>
  );
}
