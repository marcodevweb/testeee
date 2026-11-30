import * as React from "react";
import { cn } from "@/lib/utils/format";

/**
 * Representação vetorial fiel do símbolo da marca WhatsApp (geometria padrão Simple Icons /
 * diretrizes de proporção da marca WhatsApp). Armazenado localmente sem dependência de CDN.
 * Não aplicar gradientes Aurora/Bioluminescent nem deformar suas proporções.
 */
export interface WhatsAppIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export function WhatsAppIcon({ className, ...props }: WhatsAppIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
      {...props}
    >
      <path d="M12.031 2C6.506 2 2.01 6.495 2.01 12.021c0 1.766.462 3.49 1.339 5.008L2 22l5.106-1.339a9.99 9.99 0 0 0 4.925 1.258h.004c5.524 0 10.02-4.496 10.02-10.022C22.055 6.372 17.556 2 12.031 2zm5.85 14.23c-.246.693-1.43 1.324-1.99 1.407-.511.076-1.174.108-1.894-.12-.437-.139-.999-.325-1.717-.635-3.02-1.304-4.992-4.342-5.143-4.543-.15-.2-1.227-1.633-1.227-3.115 0-1.482.776-2.21 1.051-2.512.275-.301.601-.376.801-.376.2 0 .401.002.576.01.185.009.433-.07.677.517.25.602.851 2.083.926 2.234.075.151.125.327.025.527-.1.2-.15.326-.3.502-.15.176-.316.392-.451.527-.15.15-.307.313-.132.614.175.301.778 1.284 1.67 2.08 1.148 1.024 2.116 1.341 2.417 1.491.3.151.476.126.651-.075.176-.201.751-.878.952-1.179.2-.301.401-.251.676-.151.275.1 1.752.827 2.052.977.301.151.501.226.576.351.076.126.076.728-.17 1.421z" />
    </svg>
  );
}
