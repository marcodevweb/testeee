import { cn, getStoreInitials } from "@/lib/utils/format";

interface StoreAvatarProps {
  name: string;
  logoUrl?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeMap = {
  sm: "h-10 w-10 text-sm",
  md: "h-14 w-14 text-lg",
  lg: "h-16 w-16 sm:h-20 sm:w-20 text-xl sm:text-2xl",
  xl: "h-20 w-20 sm:h-24 sm:w-24 text-2xl sm:text-3xl",
};

export function StoreAvatar({ name, logoUrl, size = "md", className }: StoreAvatarProps) {
  if (logoUrl) {
    return (
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-[16px] bg-surface-muted border border-border-subtle",
          sizeMap[size],
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUrl} alt={`Logo da loja ${name}`} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[16px] bg-brand-primary font-semibold text-white select-none",
        sizeMap[size],
        className
      )}
    >
      {getStoreInitials(name)}
    </div>
  );
}
