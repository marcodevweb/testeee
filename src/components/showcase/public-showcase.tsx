"use client";

import * as React from "react";
import Link from "next/link";
import { Clock, Package, Search, Share2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { StoreAvatar } from "@/components/ui/store-avatar";
import { VitrineLogo } from "@/components/brand/vitrine-logo";
import { WhatsAppButton } from "@/components/brand/whatsapp-button";
import { ProductDetailModal } from "@/components/showcase/product-detail-modal";
import { DAYS_OF_WEEK } from "@/lib/constants/segments";
import { formatBRL } from "@/lib/utils/format";
import { getStoreOpenStatus } from "@/lib/utils/hours";
import { buildWhatsAppUrl } from "@/lib/utils/whatsapp";
import type { Product, StoreWithDetails } from "@/types";

interface PublicShowcaseProps {
  initialData: StoreWithDetails;
  initialProductId?: string | null;
}

export function PublicShowcase({ initialData, initialProductId }: PublicShowcaseProps) {
  const { store, hours, categories, products } = initialData;
  const [search, setSearch] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const [hoursModalOpen, setHoursModalOpen] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [activeProduct, setActiveProduct] = React.useState<Product | null>(() =>
    initialProductId ? products.find((p) => p.id === initialProductId) ?? null : null
  );

  const [now, setNow] = React.useState(() => new Date());
  const [origin, setOrigin] = React.useState("");
  React.useEffect(() => {
    setOrigin(window.location.origin);
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const openStatus = React.useMemo(
    () => getStoreOpenStatus(hours, store.timezone, now),
    [hours, store.timezone, now]
  );

  const categoryMap = React.useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) m.set(c.id, c.name);
    return m;
  }, [categories]);

  const filteredProducts = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== "all" && p.category_id !== selectedCategory) return false;
      if (!q) return true;
      const catName = p.category_id ? categoryMap.get(p.category_id) ?? "" : "";
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q)
      );
    });
  }, [products, search, selectedCategory, categoryMap]);

  const groupedSections = React.useMemo(() => {
    const sections: { id: string; title: string; items: Product[] }[] = [];
    for (const cat of categories) {
      const items = filteredProducts.filter((p) => p.category_id === cat.id);
      if (items.length > 0) sections.push({ id: cat.id, title: cat.name, items });
    }
    const uncategorized = filteredProducts.filter(
      (p) => !p.category_id || !categoryMap.has(p.category_id)
    );
    if (uncategorized.length > 0) {
      sections.push({
        id: "outros",
        title: sections.length > 0 ? "Outros produtos" : "Produtos",
        items: uncategorized,
      });
    }
    return sections;
  }, [categories, filteredProducts, categoryMap]);

  const handleShare = async () => {
    const url = `${window.location.origin}/`;
    if (navigator.share) {
      try {
        await navigator.share({ title: store.name, text: `Veja os produtos da ${store.name}:`, url });
        return;
      } catch {
        // cancelado ou indisponível: copia o link
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link da vitrine copiado!");
    } catch {
      setNotice("Não foi possível copiar o link.");
    }
    setTimeout(() => setNotice(null), 3000);
  };

  return (
    <div className="min-h-dvh bg-surface-canvas text-ink-primary flex flex-col">
      {notice && (
        <div
          role="status"
          className="fixed top-4 inset-x-4 sm:left-auto sm:right-4 z-50 rounded-[12px] bg-ink-primary px-4 py-3 text-[15px] font-medium text-white shadow-xl"
        >
          {notice}
        </div>
      )}

      {/* Cabeçalho claro focado na loja */}
      <header className="bg-surface-card border-b border-border-subtle">
        {store.banner_url && (
          <div className="mx-auto max-w-3xl sm:pt-4 sm:px-6">
            <div className="relative h-36 sm:h-48 md:h-52 w-full overflow-hidden bg-surface-muted sm:rounded-[16px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={store.banner_url}
                alt={`Banner da loja ${store.name}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}
        <div
          className={`mx-auto max-w-3xl px-4 pb-5 sm:px-6 ${
            store.banner_url ? "pt-3 sm:pt-4" : "pt-6"
          }`}
        >
          <div className="flex items-start gap-4">
            <StoreAvatar
              name={store.name}
              logoUrl={store.logo_url}
              size="xl"
              className={
                store.banner_url
                  ? "-mt-10 sm:-mt-12 relative z-10 ring-4 ring-surface-card shadow-sm"
                  : ""
              }
            />
            <div className="min-w-0 flex-1">
              <h1 className="text-[clamp(1.375rem,3vw,1.625rem)] font-semibold text-ink-primary leading-tight break-words line-clamp-2">
                {store.name}
              </h1>
              <p className="mt-1 text-[15px] text-ink-secondary">{store.segment_name}</p>
              <p
                data-testid="store-open-status"
                className={`mt-2.5 flex items-center gap-2 text-[15px] font-medium ${
                  openStatus.isOpen ? "text-[#15803D]" : "text-red-600"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                    openStatus.isOpen ? "bg-whatsapp" : "bg-red-500"
                  }`}
                />
                <span>
                  {openStatus.label} · {openStatus.detail}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setHoursModalOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-border-subtle bg-surface-canvas px-4 text-[15px] font-medium text-ink-primary hover:bg-surface-muted cursor-pointer"
            >
              <Clock className="h-4 w-4 text-brand-primary" />
              Ver horários
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-border-subtle bg-surface-canvas px-4 text-[15px] font-medium text-ink-primary hover:bg-surface-muted cursor-pointer"
            >
              <Share2 className="h-4 w-4 text-brand-primary" />
              Compartilhar
            </button>
          </div>

          {/* Barra de pesquisa */}
          <div className="mt-5 relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-secondary"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="O que você está procurando?"
              aria-label="Buscar produtos"
              className="w-full h-12 rounded-[12px] border border-border-subtle bg-surface-canvas pl-11 pr-4 text-base text-ink-primary placeholder:text-ink-secondary/75 focus:border-brand-primary focus:bg-surface-card focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
            />
          </div>
        </div>

        {/* Categorias */}
        {categories.length > 0 && (
          <div className="mx-auto max-w-3xl px-4 pb-4 sm:px-6">
            <div
              role="tablist"
              aria-label="Categorias de produtos"
              className="flex gap-2 overflow-x-auto no-scrollbar scroll-smooth -mx-1 px-1"
            >
              {[{ id: "all", name: "Todos" }, ...categories].map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`shrink-0 whitespace-nowrap min-h-[44px] rounded-[6px] px-5 text-[15px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-brand-primary text-white"
                        : "border border-border-subtle bg-surface-card text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Lista vertical de produtos estilo cardápio digital */}
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 pt-8 pb-14 sm:px-6 space-y-10">
        {groupedSections.length === 0 ? (
          <div className="rounded-[16px] border border-border-subtle bg-surface-card p-8 text-center">
            <Package className="mx-auto h-10 w-10 text-ink-secondary/50" />
            <h2 className="mt-3 text-lg font-semibold text-ink-primary">
              {search.trim() ? "Nenhum produto encontrado" : "Nenhum produto disponível no momento"}
            </h2>
            <p className="mt-1 text-[15px] text-ink-secondary">
              {search.trim()
                ? "Tente buscar por outro nome ou limpe o filtro."
                : "Esta loja ainda está cadastrando seus produtos."}
            </p>
          </div>
        ) : (
          groupedSections.map((section) => (
            <section key={section.id} aria-label={section.title}>
              <h2 className="text-[clamp(1.25rem,2.6vw,1.5rem)] font-semibold text-ink-primary mb-4">
                {section.title}
              </h2>
              <div className="space-y-4">
                {section.items.map((product) => {
                  const primaryImg =
                    product.images.find((i) => i.is_primary) || product.images[0];
                  const displayPrice = product.promo_price_cents ?? product.price_cents;
                  const outOfStock = product.track_stock && product.stock_quantity <= 0;
                  const quickWaUrl = buildWhatsAppUrl({
                    whatsappNumber: store.whatsapp_number,
                    storeName: store.name,
                    productName: product.name,
                    quantity: 1,
                    unitPriceCents: displayPrice,
                    productUrl: origin
                      ? `${origin}/?produto=${product.id}`
                      : undefined,
                  });

                  return (
                    <article
                      key={product.id}
                      className="rounded-[16px] border border-border-subtle bg-surface-card p-4 sm:p-5 transition-colors hover:border-brand-primary/35"
                    >
                      <div className="flex items-start gap-4">
                        <div className="min-w-0 flex-1 flex flex-col self-stretch">
                          <h3 className="text-[17px] sm:text-lg font-semibold text-ink-primary leading-snug">
                            {product.name}
                          </h3>
                          {outOfStock && (
                            <span className="mt-1 w-fit rounded-[6px] bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                              Indisponível
                            </span>
                          )}
                          {product.description && (
                            <p className="mt-1.5 text-[15px] text-ink-secondary line-clamp-2 leading-relaxed">
                              {product.description}
                            </p>
                          )}
                          <div className="mt-auto pt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                            <span className="text-xl sm:text-2xl font-semibold text-brand-primary tabular-nums">
                              {formatBRL(displayPrice)}
                            </span>
                            {product.promo_price_cents && (
                              <span className="text-sm text-ink-secondary line-through tabular-nums">
                                {formatBRL(product.price_cents)}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          aria-label={`Ver foto de ${product.name}`}
                          className="h-[104px] w-[104px] sm:h-[128px] sm:w-[128px] shrink-0 overflow-hidden rounded-[12px] bg-surface-muted cursor-pointer"
                        >
                          {primaryImg ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={primaryImg.url}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-ink-secondary/45">
                              <Package className="h-8 w-8" />
                            </div>
                          )}
                        </button>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="inline-flex min-h-[46px] items-center justify-center rounded-[6px] border border-border-subtle bg-surface-canvas px-3 text-[15px] font-medium text-ink-primary hover:bg-surface-muted cursor-pointer"
                        >
                          Ver detalhes
                        </button>
                        {quickWaUrl && !outOfStock ? (
                          <WhatsAppButton
                            href={quickWaUrl}
                            size="md"
                            className="min-h-[46px] px-3 text-[15px] font-semibold"
                          >
                            <span className="min-[420px]:hidden">Fazer pedido</span>
                            <span className="hidden min-[420px]:inline">Pedir pelo WhatsApp</span>
                          </WhatsAppButton>
                        ) : (
                          <span className="inline-flex min-h-[46px] items-center justify-center text-sm text-ink-secondary">
                            {outOfStock ? "Sem estoque" : "WhatsApp indisponível"}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      <footer className="border-t border-border-subtle bg-surface-card py-5 px-4">
        <div className="mx-auto max-w-3xl flex items-center justify-between gap-3 text-sm text-ink-secondary">
          <span>Vitrine criada com</span>
          <Link href="/" className="inline-flex items-center hover:opacity-90">
            <VitrineLogo theme="light" />
          </Link>
        </div>
      </footer>

      <Modal
        open={hoursModalOpen}
        onClose={() => setHoursModalOpen(false)}
        title="Horários de funcionamento"
        description={`Fuso horário: ${store.timezone}`}
        maxWidthClass="sm:max-w-md"
      >
        <div className="space-y-2.5">
          {DAYS_OF_WEEK.map(({ day, label }) => {
            const sched = hours.find((h) => h.day_of_week === day);
            return (
              <div
                key={day}
                className="flex items-center justify-between gap-3 rounded-[12px] border border-border-subtle bg-surface-canvas px-4 py-3 text-[15px]"
              >
                <span className="font-semibold text-ink-primary">{label}</span>
                <span className="text-ink-secondary text-right">
                  {!sched || sched.is_closed
                    ? "Fechado"
                    : sched.is_24h
                      ? "Aberto 24 horas"
                      : sched.intervals.map((i) => `${i.open} às ${i.close}`).join(" · ")}
                </span>
              </div>
            );
          })}
        </div>
      </Modal>

      <ProductDetailModal
        product={activeProduct}
        categoryName={
          activeProduct?.category_id ? categoryMap.get(activeProduct.category_id) : undefined
        }
        store={store}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
}
