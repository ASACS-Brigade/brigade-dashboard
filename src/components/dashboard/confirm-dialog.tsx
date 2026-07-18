"use client";

import { AlertTriangle, X } from "lucide-react";

export type ConfirmDialogState = {
  title: string;
  body: string;
  confirmLabel?: string;
  tone?: "danger" | "default";
  onConfirm: () => void | Promise<void>;
};

export default function ConfirmDialog({
  action,
  onClose,
}: {
  action: ConfirmDialogState | null;
  onClose: () => void;
}) {
  if (!action) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/55 p-4">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
          <div className="flex gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <AlertTriangle size={20} />
            </span>
            <div>
              <h2 className="text-lg font-black text-slate-950">
                {action.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {action.body}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 p-2 text-slate-600"
            aria-label="Close confirmation"
          >
            <X size={17} />
          </button>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-lg border border-slate-200 px-4 text-sm font-black text-slate-700"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={async () => {
              await action.onConfirm();
              onClose();
            }}
            className={`min-h-11 rounded-lg px-4 text-sm font-black text-white ${
              action.tone === "danger" ? "bg-red-600" : "bg-[#0f3157]"
            }`}
          >
            {action.confirmLabel ?? "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
