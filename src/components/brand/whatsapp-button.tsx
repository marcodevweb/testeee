import * as React from "react";
import { WhatsAppIcon } from "@/components/brand/whatsapp-icon";
import { cn } from "@/lib/utils/format";

export interface WhatsAppButtonProps {
  href?: string | null;
  onClick?: () => void;
  children: React.ReactNode;
  trailing?: React.ReactNode;
  disabled?: boolean;
  type?: "button" | "submit";
  size?: "sm" | "md" | "lg";
  className?: string;
  "data-testid"?: string;
}

const sizeClasses = {
  sm: "min-h-[40px] px-3.5 py-2 text-sm",
  md: "min-h-[44px] px-4 py-2.5 text-sm",
  lg: "min-h-[48px] px-5 py-3 text-base",
};

export function WhatsAppButton({
  href,
  onClick,
  children,
  trailing,
  disabled = false,
  type = "button",
  size = "md",
  className,
  "data-testid": dataTestId,
}: WhatsAppButtonProps) {
  const baseClasses = cn(
    "inline-flex items-center justify-center gap-2 rounded-[6px] font-medium transition-colors select-none cursor-pointer",
    "bg-[#25D366] text-[#011D1C] hover:bg-[#20BD5A] active:bg-[#1AA64E]",
    "disabled:opacity-50 disabled:pointer-events-none",
    trailing && "justify-between",
    sizeClasses[size],
    className
  );

  if (href && !disabled) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-testid={dataTestId}
        className={baseClasses}
      >
        <span className="inline-flex items-center gap-2">
          <WhatsAppIcon className="h-[18px] w-[18px]" />
          <span>{children}</span>
        </span>
        {trailing}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-testid={dataTestId}
      className={baseClasses}
    >
      <span className="inline-flex items-center gap-2">
        <WhatsAppIcon className="h-[18px] w-[18px]" />
        <span>{children}</span>
      </span>
      {trailing}
    </button>
  );
}
