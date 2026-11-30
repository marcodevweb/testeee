"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/format";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = "sm:max-w-2xl",
}: ModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-liquid-abyss/60 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "flex flex-col w-full bg-surface-card text-ink-primary h-[100dvh] sm:h-auto sm:max-h-[90dvh] sm:rounded-[16px] sm:border sm:border-border-subtle shadow-2xl overflow-hidden",
          maxWidthClass
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle bg-surface-card px-5 py-4 sm:px-7 sm:py-5 shrink-0">
          <div className="min-w-0">
            <h2
              id="modal-title"
              className="text-[clamp(1.25rem,2.4vw,1.5rem)] font-semibold text-ink-primary leading-snug"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-[15px] text-ink-secondary leading-relaxed">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] text-ink-secondary hover:bg-surface-muted hover:text-ink-primary cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7 sm:py-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>
  );
}
