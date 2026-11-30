import { cn } from "@/lib/utils/format";

interface VitrineLogoProps {
  compact?: boolean;
  theme?: "dark" | "light";
  className?: string;
}

export function VitrineLogo({
  compact = false,
  theme = "dark",
  className,
}: VitrineLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/logo-symbol.svg"
        alt="VitrineJá"
        width={32}
        height={32}
        className="h-8 w-8 shrink-0"
      />
      {!compact && (
        <span
          className={cn(
            "text-[19px] font-semibold tracking-[-0.03em]",
            theme === "light" ? "text-ink-primary" : "text-platinum"
          )}
        >
          VitrineJá
        </span>
      )}
    </span>
  );
}
