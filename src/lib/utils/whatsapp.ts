import { formatBRL, isValidWhatsAppNumber } from "@/lib/utils/format";

export interface WhatsAppOrderParams {
  whatsappNumber: string | null | undefined;
  storeName: string;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  selectedVariations?: Record<string, string>;
  productUrl?: string;
}

export function buildWhatsAppMessage(params: WhatsAppOrderParams): string {
  const {
    storeName,
    productName,
    quantity,
    unitPriceCents,
    selectedVariations,
    productUrl,
  } = params;

  const totalCents = unitPriceCents * quantity;
  const lines: string[] = [
    `Olá! Vi este produto na vitrine da ${storeName} e tenho interesse.`,
    "",
    `Produto: ${productName}`,
    `Quantidade: ${quantity}`,
  ];

  if (selectedVariations) {
    for (const [group, option] of Object.entries(selectedVariations)) {
      if (group && option) {
        lines.push(`${group}: ${option}`);
      }
    }
  }

  lines.push(`Valor unitário: ${formatBRL(unitPriceCents)}`);
  lines.push(`Valor total: ${formatBRL(totalCents)}`);
  lines.push("");
  lines.push("Gostaria de mais informações para finalizar meu pedido.");

  if (productUrl) {
    lines.push("");
    lines.push(`Link do produto: ${productUrl}`);
  }

  return lines.join("\n");
}

export function buildWhatsAppUrl(params: WhatsAppOrderParams): string | null {
  if (!isValidWhatsAppNumber(params.whatsappNumber)) {
    return null;
  }
  const cleanNumber = params.whatsappNumber!.replace(/\D/g, "");
  const message = buildWhatsAppMessage(params);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppTestUrl(
  whatsappNumber: string | null | undefined,
  storeName: string
): string | null {
  if (!isValidWhatsAppNumber(whatsappNumber)) {
    return null;
  }
  const cleanNumber = whatsappNumber!.replace(/\D/g, "");
  const message = `Olá! Este é um teste de conexão da vitrine digital da ${storeName}. Tudo pronto para receber pedidos!`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
