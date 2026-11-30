import { RESERVED_SLUGS } from "@/lib/constants/segments";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBRL(cents: number): string {
  const value = cents / 100;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
    .format(value)
    .replace(/\u00A0/g, " ");
}

export function parseCurrencyToCents(input: string): number {
  const cleaned = input.replace(/[^\d,.-]/g, "").trim();
  if (!cleaned) return 0;
  // Se tiver vírgula, assume formato brasileiro (1.299,90)
  if (cleaned.includes(",")) {
    const normalized = cleaned.replace(/\./g, "").replace(",", ".");
    const num = Number.parseFloat(normalized);
    return Number.isFinite(num) && num >= 0 ? Math.round(num * 100) : 0;
  }
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) && num >= 0 ? Math.round(num * 100) : 0;
}

export function centsToInputString(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "";
  return (cents / 100).toFixed(2).replace(".", ",");
}

export function slugify(text: string): string {
  const base = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!base) return "minha-loja";
  if (RESERVED_SLUGS.has(base)) return `${base}-loja`;
  return base;
}

export function generateUniqueSlug(name: string, existingSlugs: Set<string>): string {
  const base = slugify(name);
  if (!existingSlugs.has(base)) return base;
  let counter = 2;
  while (existingSlugs.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function getStoreInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "VJ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function normalizeWhatsAppNumber(countryCode: string, dddAndNumber: string): string {
  const cc = countryCode.replace(/\D/g, "") || "55";
  let num = dddAndNumber.replace(/\D/g, "");
  if (num.startsWith(cc) && num.length >= 12) {
    return num;
  }
  if (num.startsWith("0")) {
    num = num.slice(1);
  }
  return `${cc}${num}`;
}

export function formatWhatsAppDisplay(fullNumber: string | null | undefined): string {
  if (!fullNumber) return "";
  const digits = fullNumber.replace(/\D/g, "");
  if (digits.startsWith("55") && digits.length === 13) {
    return `+55 (${digits.slice(2, 4)}) ${digits.slice(4, 9)}-${digits.slice(9)}`;
  }
  if (digits.startsWith("55") && digits.length === 12) {
    return `+55 (${digits.slice(2, 4)}) ${digits.slice(4, 8)}-${digits.slice(8)}`;
  }
  return `+${digits}`;
}

export function isValidWhatsAppNumber(fullNumber: string | null | undefined): boolean {
  if (!fullNumber) return false;
  const digits = fullNumber.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}
