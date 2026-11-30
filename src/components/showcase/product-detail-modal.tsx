"use client";

import * as React from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Package,
  Plus,
  Share2,
  X,
} from "lucide-react";
import { WhatsAppButton } from "@/components/brand/whatsapp-button";
import { formatBRL } from "@/lib/utils/format";
import { buildWhatsAppUrl } from "@/lib/utils/whatsapp";
import type { Product, Store } from "@/types";

interface ProductDetailModalProps {
  product: Product | null;
  categoryName?: string;
  store: Store;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  categoryName,
  store,
  onClose,
}: ProductDetailModalProps) {
  const [activeImgIdx, setActiveImgIdx] = React.useState(0);
  const [zoomed, setZoomed] = React.useState(false);
  const [quantity, setQuantity] = React.useState(1);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [origin, setOrigin] = React.useState("");
  const [selectedVariations, setSelectedVariations] = React.useState<Record<string, string>>({});
  const touchStartX = React.useRef<number | null>(null);

  React.useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const variationGroups = React.useMemo(() => {
    if (!product) return [];
    const map = new Map<string, Product["variations"]>();
    for (const v of product.variations) {
      const list = map.get(v.group_name) ?? [];
      list.push(v);
      map.set(v.group_name, list);
    }
    return Array.from(map.entries());
  }, [product]);

  React.useEffect(() => {
    if (!product) return;
    setActiveImgIdx(Math.max(0, product.images.findIndex((i) => i.is_primary)));
    setZoomed(false);
    setQuantity(1);
    const defaults: Record<string, string> = {};
    for (const [group, opts] of variationGroups) {
      if (opts[0]) defaults[group] = opts[0].option_name;
    }
    setSelectedVariations(defaults);
  }, [product, variationGroups]);

  React.useEffect(() => {
    if (!product) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (zoomed) setZoomed(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [product, zoomed, onClose]);

  if (!product) return null;

  let unitPriceCents = product.promo_price_cents ?? product.price_cents;
  let maxStock: number | null = product.track_stock ? product.stock_quantity : null;

  for (const [group, option] of Object.entries(selectedVariations)) {
    const match = product.variations.find(
      (v) => v.group_name === group && v.option_name === option
    );
    if (match) {
      if (match.price_cents !== null) unitPriceCents = match.price_cents;
      if (product.track_stock && match.stock_quantity !== null) {
        maxStock =
          maxStock === null ? match.stock_quantity : Math.min(maxStock, match.stock_quantity);
      }
    }
  }

  const outOfStock = maxStock !== null && maxStock <= 0;
  const totalPriceCents = unitPriceCents * quantity;
  const productUrl = origin
    ? `${origin}/?produto=${product.id}`
    : undefined;

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: store.whatsapp_number,
    storeName: store.name,
    productName: product.name,
    quantity,
    unitPriceCents,
    selectedVariations,
    productUrl,
  });

  const images = product.images;
  const currentImg = images[activeImgIdx] ?? images[0];
  const prevImage = () =>
    images.length > 1 && setActiveImgIdx((i) => (i - 1 + images.length) % images.length);
  const nextImage = () =>
    images.length > 1 && setActiveImgIdx((i) => (i + 1) % images.length);

  const handleShare = async () => {
    if (!productUrl) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `${product.name} - ${store.name}`,
          url: productUrl,
        });
        return;
      } catch {
        // cai para cópia do link
      }
    }
    try {
      await navigator.clipboard.writeText(productUrl);
      setNotice("Link do produto copiado!");
    } catch {
      setNotice("Não foi possível copiar o link.");
    }
    setTimeout(() => setNotice(null), 3000);
  };

  const iconBtn =
    "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] text-ink-primary hover:bg-surface-muted cursor-pointer";
  const overlayBtn =
    "absolute top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface-card/85 text-ink-primary shadow-sm hover:bg-surface-card cursor-pointer";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-liquid-abyss/60 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex flex-col w-full h-[100dvh] sm:h-auto sm:max-h-[92dvh] sm:max-w-4xl sm:rounded-[16px] sm:border sm:border-border-subtle bg-surface-card text-ink-primary shadow-2xl overflow-hidden">
        {/* Cabeçalho compacto claro */}
        <div className="flex items-center justify-between gap-2 border-b border-border-subtle bg-surface-card px-2 py-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Voltar para a vitrine"
            className={iconBtn}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <p className="min-w-0 flex-1 truncate text-center text-[15px] font-medium text-ink-secondary">
            {categoryName ?? store.name}
          </p>
          <div className="flex">
            <button
              type="button"
              onClick={handleShare}
              aria-label="Compartilhar produto"
              className={iconBtn}
            >
              <Share2 className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhes do produto"
              className={`${iconBtn} hidden sm:inline-flex`}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {notice && (
          <p
            role="status"
            className="bg-brand-primary px-4 py-2 text-center text-[15px] font-medium text-white"
          >
            {notice}
          </p>
        )}

        {/* Conteúdo rolável */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain bg-surface-canvas sm:bg-surface-card">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 p-4 sm:p-6">
            {/* Galeria sem faixas brancas artificiais */}
            <div className="md:col-span-6 space-y-3 min-w-0">
              <div
                className="relative overflow-hidden rounded-[12px] bg-surface-muted flex items-center justify-center select-none"
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current === null) return;
                  const diff =
                    (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
                  if (Math.abs(diff) > 40) (diff > 0 ? prevImage : nextImage)();
                  touchStartX.current = null;
                }}
              >
                {currentImg ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentImg.url}
                      alt={`${product.name} - foto ${activeImgIdx + 1}`}
                      className="block w-full h-auto max-h-[52dvh] md:max-h-[60dvh] object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setZoomed(true)}
                      aria-label="Ampliar imagem"
                      className="absolute right-2.5 top-2.5 inline-flex h-10 w-10 items-center justify-center rounded-[6px] bg-surface-card/85 text-ink-primary shadow-sm hover:bg-surface-card cursor-pointer"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center text-ink-secondary/45">
                    <Package className="h-12 w-12" />
                  </div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevImage}
                      aria-label="Foto anterior"
                      className={`${overlayBtn} left-2`}
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={nextImage}
                      aria-label="Próxima foto"
                      className={`${overlayBtn} right-2`}
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <div
                      className="absolute bottom-2.5 left-0 right-0 flex justify-center gap-1.5"
                      aria-hidden="true"
                    >
                      {images.map((img, i) => (
                        <span
                          key={img.id}
                          className={`h-1.5 rounded-full transition-all ${
                            i === activeImgIdx ? "w-5 bg-white shadow" : "w-1.5 bg-white/60"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
                  {images.map((img, i) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImgIdx(i)}
                      aria-label={`Ver foto ${i + 1}`}
                      aria-current={i === activeImgIdx}
                      className={`h-16 w-16 shrink-0 overflow-hidden rounded-[8px] bg-surface-muted cursor-pointer transition-opacity ${
                        i === activeImgIdx
                          ? "ring-2 ring-brand-primary"
                          : "opacity-65 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Informações */}
            <div className="md:col-span-6 flex flex-col gap-5 min-w-0">
              <div>
                <h1
                  id="product-detail-title"
                  className="text-[clamp(1.375rem,3vw,1.75rem)] font-semibold text-ink-primary leading-snug break-words"
                >
                  {product.name}
                </h1>
                {product.brand && (
                  <p className="mt-1 text-[15px] text-ink-secondary">Marca: {product.brand}</p>
                )}
                <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span
                    data-testid="detail-unit-price"
                    className="text-[clamp(1.75rem,5vw,2rem)] font-semibold text-brand-primary tabular-nums leading-none"
                  >
                    {formatBRL(unitPriceCents)}
                  </span>
                  {product.promo_price_cents && unitPriceCents === product.promo_price_cents && (
                    <span className="text-base text-ink-secondary line-through tabular-nums">
                      {formatBRL(product.price_cents)}
                    </span>
                  )}
                  <span className="text-sm text-ink-secondary">/ {product.unit}</span>
                </div>
                {maxStock !== null && (
                  <p
                    className={`mt-2 text-[15px] font-medium ${
                      outOfStock ? "text-red-600" : "text-[#15803D]"
                    }`}
                  >
                    {outOfStock
                      ? "Produto indisponível no momento"
                      : `${maxStock} disponível(is) em estoque`}
                  </p>
                )}
              </div>

              {product.description && (
                <p className="text-base leading-relaxed text-ink-secondary whitespace-pre-line">
                  {product.description}
                </p>
              )}

              {product.attributes.length > 0 && (
                <dl className="rounded-[12px] border border-border-subtle bg-surface-card sm:bg-surface-canvas p-4 space-y-2.5">
                  {product.attributes.map((attr) => (
                    <div key={attr.id} className="flex justify-between gap-3 text-[15px]">
                      <dt className="text-ink-secondary">{attr.label}</dt>
                      <dd className="font-semibold text-ink-primary text-right">{attr.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {variationGroups.map(([group, options]) => (
                <div key={group}>
                  <p className="text-[15px] font-semibold text-ink-primary mb-2.5">{group}</p>
                  <div className="flex flex-wrap gap-2.5">
                    {options.map((opt) => {
                      const selected = selectedVariations[group] === opt.option_name;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSelectedVariations((prev) => ({ ...prev, [group]: opt.option_name }));
                            setQuantity(1);
                          }}
                          className={`min-h-[44px] rounded-[6px] border px-4 text-[15px] font-medium transition-colors cursor-pointer ${
                            selected
                              ? "border-brand-primary bg-brand-primary text-white"
                              : "border-border-subtle bg-surface-card text-ink-primary hover:bg-surface-muted"
                          }`}
                        >
                          {opt.option_name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between rounded-[12px] border border-border-subtle bg-surface-card sm:bg-surface-canvas p-4">
                <span className="text-[15px] font-semibold text-ink-primary">Quantidade</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Diminuir quantidade"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-border-subtle bg-surface-card text-ink-primary disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span
                    data-testid="detail-quantity"
                    className="w-9 text-center text-lg font-semibold text-ink-primary tabular-nums"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Aumentar quantidade"
                    disabled={outOfStock || (maxStock !== null && quantity >= maxStock)}
                    onClick={() =>
                      setQuantity((q) => (maxStock !== null ? Math.min(maxStock, q + 1) : q + 1))
                    }
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-border-subtle bg-surface-card text-ink-primary disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Compra no desktop */}
              <div className="hidden sm:block">
                {whatsappUrl && !outOfStock ? (
                  <WhatsAppButton
                    href={whatsappUrl}
                    size="lg"
                    data-testid="detail-whatsapp-btn"
                    className="w-full font-semibold"
                    trailing={
                      <span data-testid="detail-total-price" className="tabular-nums font-semibold">
                        {formatBRL(totalPriceCents)}
                      </span>
                    }
                  >
                    Pedir pelo WhatsApp
                  </WhatsAppButton>
                ) : (
                  <p className="rounded-[6px] bg-surface-muted px-5 py-3.5 text-center text-[15px] font-medium text-ink-secondary">
                    {outOfStock ? "Produto indisponível" : "WhatsApp da loja não configurado"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé de compra (mobile): fora da área rolável, sem sobrepor conteúdo */}
        <div className="sm:hidden shrink-0 border-t border-border-subtle bg-surface-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[15px] text-ink-secondary">Total</span>
            <span className="text-xl font-semibold text-brand-primary tabular-nums">
              {formatBRL(totalPriceCents)}
            </span>
          </div>
          {whatsappUrl && !outOfStock ? (
            <WhatsAppButton
              href={whatsappUrl}
              size="lg"
              data-testid="detail-whatsapp-btn-mobile"
              className="w-full font-semibold"
            >
              Pedir pelo WhatsApp
            </WhatsAppButton>
          ) : (
            <p className="rounded-[6px] bg-surface-muted px-4 py-3.5 text-center text-[15px] font-medium text-ink-secondary">
              {outOfStock ? "Produto indisponível" : "WhatsApp da loja não configurado"}
            </p>
          )}
        </div>
      </div>

      {zoomed && currentImg && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4"
          onClick={() => setZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="Fechar ampliação"
            className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-[6px] bg-white/15 text-white cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentImg.url}
            alt={product.name}
            className="max-h-[92dvh] max-w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
