"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";
import type { ApiErrorBody } from "@/types/api";

interface DeleteLeadButtonProps {
  leadId: string;
  leadName: string;
  variant?: "button" | "link";
  onDeleted?: () => void;
}

export function DeleteLeadButton({
  leadId,
  leadName,
  variant = "button",
  onDeleted,
}: DeleteLeadButtonProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errJson = (await response.json().catch(() => null)) as ApiErrorBody | null;
        throw new Error(errJson?.error?.message ?? "Failed to delete lead.");
      }

      setDialogOpen(false);
      showToast({
        type: "success",
        title: "Lead deleted",
        message: `${leadName} has been removed.`,
      });

      if (onDeleted) {
        onDeleted();
      } else {
        router.push("/leads");
      }
      router.refresh();
    } catch (err) {
      showToast({
        type: "error",
        title: "Delete failed",
        message:
          err instanceof Error ? err.message : "Unable to delete this lead.",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setDialogOpen(true)}
        className={
          variant === "link"
            ? "font-medium text-red-600 hover:text-red-700 focus:outline-none focus:underline"
            : "inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-xs transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
        }
      >
        Delete
      </button>

      <ConfirmDialog
        open={dialogOpen}
        title="Delete lead"
        description={`Are you sure you want to delete "${leadName}"? This action cannot be undone.`}
        confirmLabel="Delete lead"
        isConfirming={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDialogOpen(false)}
      />
    </>
  );
}
