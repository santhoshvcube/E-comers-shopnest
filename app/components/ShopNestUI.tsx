"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type Category = "All" | "Men" | "Women" | "Electronics" | "Home" | "Beauty";

type Product = {
  id: string;
  name: string;
  category: Exclude<Category, "All">;
  priceCents: number;
  rating: number; // 0..5
  reviewCount: number;
  badge?: "Bestseller" | "New" | "Deal";
  imageUrl: string;
};

type CartLine = {
  productId: string;
  qty: number;
};

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatPrice(priceCents: number) {
  return INR.format(Math.round(priceCents / 100));
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function Stars({ rating }: { rating: number }) {
  const full = clamp(Math.round(rating), 0, 5);
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < full;
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className={`h-4 w-4 ${filled ? "text-amber-500" : "text-slate-300"}`}
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 17.3l-6.18 3.7 1.64-7.03L2 9.24l7.19-.61L12 2l2.81 6.63 7.19.61-5.46 4.73L18.18 21z" />
          </svg>
        );
      })}
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 backdrop-blur">
      {children}
    </span>
  );
}

const PRODUCTS: Product[] = [
  {
    id: "p-1",
    name: "AirFlex Running Sneakers",
    category: "Men",
    priceCents: 299900,
    rating: 4.6,
    reviewCount: 1842,
    badge: "Bestseller",
    imageUrl:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-2",
    name: "SilkGlow Skincare Kit",
    category: "Beauty",
    priceCents: 149900,
    rating: 4.4,
    reviewCount: 639,
    badge: "Deal",
    imageUrl:
      "https://images.unsplash.com/photo-1612810806563-4cb8265a23d1?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-3",
    name: "NoiseCancel Pro Headphones",
    category: "Electronics",
    priceCents: 699900,
    rating: 4.7,
    reviewCount: 2219,
    badge: "Bestseller",
    imageUrl:
      "https://images.unsplash.com/photo-1518441311857-1c2b6e18e95a?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-4",
    name: "Aurora Linen Dress",
    category: "Women",
    priceCents: 239900,
    rating: 4.3,
    reviewCount: 412,
    badge: "New",
    imageUrl:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-5",
    name: "Minimal Oak Desk Lamp",
    category: "Home",
    priceCents: 179900,
    rating: 4.5,
    reviewCount: 507,
    badge: "Deal",
    imageUrl:
      "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-6",
    name: "Everyday Tote Bag",
    category: "Women",
    priceCents: 99900,
    rating: 4.2,
    reviewCount: 285,
    imageUrl:
      "https://images.unsplash.com/photo-1523779105320-d1cd346ff52b?auto=format&fit=crop&w=1200&q=70",
  },
];

export default function ShopNestUI() {
  const [query, setQuery] = useState<string>("");
  const [category, setCategory] = useState<Category>("All");
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [cart, setCart] = useState<CartLine[]>([
    { productId: "p-3", qty: 1 },
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchesCategory = category === "All" ? true : p.category === category;
      const matchesQuery =
        q.length === 0 ? true : p.name.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  const cartCount = useMemo(
    () => cart.reduce((sum, l) => sum + l.qty, 0),
    [cart]
  );

  const cartLines = useMemo(() => {
    const byId = new Map(PRODUCTS.map((p) => [p.id, p] as const));
    return cart
      .map((l) => {
        const product = byId.get(l.productId);
        if (!product) return null;
        return { ...l, product };
      })
      .filter((x): x is { productId: string; qty: number; product: Product } =>
        Boolean(x)
      );
  }, [cart]);

  const subtotalCents = useMemo(() => {
    return cartLines.reduce((sum, l) => sum + l.product.priceCents * l.qty, 0);
  }, [cartLines]);

  const shippingCents = subtotalCents >= 499900 || subtotalCents === 0 ? 0 : 4900;
  const totalCents = subtotalCents + shippingCents;

  function addToCart(productId: string) {
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.productId === productId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { productId, qty: 1 }];
    });
    setCartOpen(true);
  }

  function updateQty(productId: string, nextQty: number) {
    setCart((prev) => {
      if (nextQty <= 0) return prev.filter((l) => l.productId !== productId);
      return prev.map((l) => (l.productId === productId ? { ...l, qty: nextQty } : l));
    });
  }

  return (
    <div className="bg-slate-950 text-slate-900">
      {/* Top glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(900px_420px_at_50%_0%,rgba(56,189,248,0.22),rgba(99,102,241,0.12),transparent_70%)]" />

      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:py-4">
          <a
            href="#"
            className="flex items-center gap-2 rounded-xl px-2 py-1 text-white"
            aria-label="ShopNest Home"
          >
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 shadow-[0_10px_30px_rgba(56,189,248,0.25)]">
              <span className="text-sm font-black">SN</span>
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-wide">ShopNest</div>
              <div className="text-[11px] text-white/60">Realtime commerce</div>
            </div>
          </a>

          <nav className="hidden items-center gap-1 md:flex">
            {[
              { label: "Shop", href: "#shop" },
              { label: "Deals", href: "#deals" },
              { label: "Orders", href: "#orders" },
              { label: "Support", href: "#support" },
            ].map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="rounded-xl px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/5 hover:text-white"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex flex-1 items-center justify-end gap-2 sm:gap-3">
            <div className="relative hidden w-full max-w-md sm:block">
              <div className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-white/50">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <path d="M10 18a8 8 0 1 1 5.293-14.293A8 8 0 0 1 10 18Zm11 3-6-6 1.414-1.414 6 6L21 21Z" />
                </svg>
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, brands and more…"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-10 py-2.5 text-sm text-white placeholder:text-white/40 outline-none ring-0 focus:border-sky-400/40 focus:bg-white/10"
              />
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10"
              aria-label="Open cart"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-white/90" fill="currentColor" aria-hidden="true">
                <path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM6.2 6h15.3a1 1 0 0 1 .98 1.2l-1.5 7a1 1 0 0 1-.98.8H8a1 1 0 0 1-.97-.76L5.28 3.5H2a1 1 0 1 1 0-2h4a1 1 0 0 1 .97.76L7.75 6Z" />
              </svg>
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-sky-400 px-1 text-[11px] font-black text-slate-950">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              className="hidden rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 px-3 py-2 text-sm font-semibold text-slate-950 shadow-[0_12px_30px_rgba(99,102,241,0.25)] hover:brightness-110 sm:inline-flex"
            >
              Sign in
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <div className="mx-auto max-w-6xl px-4 pb-3 sm:hidden">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-sky-400/40 focus:bg-white/10"
          />
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:pt-12">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          {/* Hero + filters */}
          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-6 text-white shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/80 ring-1 ring-white/10">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live deals • Fast checkout • Smart search
                </div>
                <h1 className="mt-3 text-balance text-3xl font-black tracking-tight sm:text-4xl">
                  Discover your next favorite{" "}
                  <span className="bg-gradient-to-r from-sky-300 to-indigo-300 bg-clip-text text-transparent">
                    everyday essential
                  </span>
                  .
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
                  ShopNest is a modern, responsive storefront UI with product discovery,
                  cart, and checkout-ready patterns—built to feel familiar like top marketplaces.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Pill>Free delivery over {formatPrice(499900)}</Pill>
                <Pill>Easy returns</Pill>
                <Pill>24×7 support</Pill>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-2">
                {(Array.from(["All", "Men", "Women", "Electronics", "Home", "Beauty"]) as Category[]).map(
                  (c) => {
                    const active = c === category;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCategory(c)}
                        className={[
                          "rounded-2xl px-3 py-2 text-sm font-semibold transition",
                          active
                            ? "bg-white text-slate-950"
                            : "border border-white/10 bg-white/5 text-white/80 hover:bg-white/10",
                        ].join(" ")}
                        aria-pressed={active}
                      >
                        {c}
                      </button>
                    );
                  }
                )}
              </div>

              <div className="sm:ml-auto">
                <button
                  type="button"
                  className="w-full rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_12px_30px_rgba(56,189,248,0.18)] hover:brightness-110 sm:w-auto"
                  onClick={() => {
                    const el = document.getElementById("shop");
                    el?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  Browse products
                </button>
              </div>
            </div>
          </div>

          {/* Summary card (static for now) */}
          <aside className="rounded-3xl border border-white/10 bg-white/5 p-6 text-white shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white/80">Today’s Highlights</div>
                <div className="mt-1 text-2xl font-black">Top picks for you</div>
                <div className="mt-2 text-sm text-white/70">
                  Curated cards, ratings, and add-to-cart interactions. Backend wiring comes next.
                </div>
              </div>
              <div className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/10">
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-sky-300" fill="currentColor" aria-hidden="true">
                  <path d="M3 13a9 9 0 1 1 18 0v8a1 1 0 0 1-1 1h-3v-7h-2v7H9v-7H7v7H4a1 1 0 0 1-1-1v-8Z" />
                </svg>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              {[
                { title: "Realtime order updates", desc: "Notifications + tracking UI pattern", tone: "bg-emerald-500/15 text-emerald-200 ring-emerald-500/20" },
                { title: "Secure checkout flow", desc: "Step-based layout ready for integration", tone: "bg-sky-500/15 text-sky-200 ring-sky-500/20" },
                { title: "Admin-friendly catalog", desc: "CRUD-ready cards & tables design", tone: "bg-indigo-500/15 text-indigo-200 ring-indigo-500/20" },
              ].map((x) => (
                <div key={x.title} className={`rounded-2xl p-4 ring-1 ${x.tone}`}>
                  <div className="text-sm font-bold">{x.title}</div>
                  <div className="mt-1 text-sm opacity-90">{x.desc}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/70">Cart subtotal</span>
                <span className="font-semibold">{formatPrice(subtotalCents)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-white/70">Shipping</span>
                <span className="font-semibold">
                  {shippingCents === 0 ? "Free" : formatPrice(shippingCents)}
                </span>
              </div>
              <div className="mt-3 h-px bg-white/10" />
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-white/70">Total</span>
                <span className="text-lg font-black">{formatPrice(totalCents)}</span>
              </div>
              <button
                type="button"
                className="mt-4 w-full rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 hover:brightness-95"
                onClick={() => setCartOpen(true)}
              >
                Review cart
              </button>
            </div>
          </aside>
        </div>

        {/* Product grid */}
        <div id="shop" className="mt-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-black text-white">Popular products</h2>
              <p className="text-sm text-white/60">
                Search, filter, and add to cart (UI only for now).
              </p>
            </div>

            <div className="text-sm text-white/60">
              Showing <span className="font-semibold text-white">{filtered.length}</span>{" "}
              of <span className="font-semibold text-white">{PRODUCTS.length}</span>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <article
                key={p.id}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_24px_60px_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                <div className="relative h-44 w-full">
                  <Image
                    src={p.imageUrl}
                    alt={p.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    priority={false}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                  <div className="absolute left-3 top-3 flex items-center gap-2">
                    <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur">
                      {p.category}
                    </span>
                    {p.badge && (
                      <span className="rounded-full bg-sky-400/20 px-2.5 py-1 text-xs font-semibold text-sky-100 ring-1 ring-sky-400/25 backdrop-blur">
                        {p.badge}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 text-white">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold leading-tight">{p.name}</h3>
                    <div className="shrink-0 rounded-2xl bg-white/10 px-3 py-1.5 text-sm font-black ring-1 ring-white/10">
                      {formatPrice(p.priceCents)}
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-3 text-sm text-white/70">
                    <div className="flex items-center gap-2">
                      <Stars rating={p.rating} />
                      <span className="font-semibold text-white/80">{p.rating.toFixed(1)}</span>
                      <span className="text-white/40">({p.reviewCount})</span>
                    </div>
                    <span className="text-white/50">Fast delivery</span>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      className="flex-1 rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_12px_30px_rgba(99,102,241,0.2)] hover:brightness-110"
                      onClick={() => addToCart(p.id)}
                    >
                      Add to cart
                    </button>
                    <button
                      type="button"
                      className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-semibold text-white/80 hover:bg-white/10"
                      aria-label="Add to wishlist (UI only)"
                    >
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                        <path d="M12 21s-7-4.438-9.33-8.337C.764 9.25 2.466 5.8 6.08 5.2c1.86-.31 3.52.48 4.59 1.79 1.07-1.31 2.73-2.1 4.59-1.79 3.61.6 5.31 4.05 3.41 7.463C19 16.562 12 21 12 21Z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <footer className="mt-14 border-t border-white/10 pt-8 text-white/60">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm">
              <span className="font-semibold text-white">ShopNest</span> • UI foundation (no backend yet)
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              <a className="rounded-xl px-3 py-2 hover:bg-white/5" href="#deals">
                Deals
              </a>
              <a className="rounded-xl px-3 py-2 hover:bg-white/5" href="#orders">
                Orders
              </a>
              <a className="rounded-xl px-3 py-2 hover:bg-white/5" href="#support">
                Support
              </a>
            </div>
          </div>
        </footer>
      </section>

      {/* Cart drawer */}
      <div
        className={[
          "fixed inset-0 z-40 transition",
          cartOpen ? "pointer-events-auto" : "pointer-events-none",
        ].join(" ")}
        aria-hidden={!cartOpen}
      >
        <div
          className={[
            "absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity",
            cartOpen ? "opacity-100" : "opacity-0",
          ].join(" ")}
          onClick={() => setCartOpen(false)}
        />
        <aside
          className={[
            "absolute right-0 top-0 h-full w-full max-w-md border-l border-white/10 bg-slate-950 text-white shadow-[0_40px_120px_rgba(0,0,0,0.6)] transition-transform",
            cartOpen ? "translate-x-0" : "translate-x-full",
          ].join(" ")}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <div className="text-sm font-semibold text-white/80">Your cart</div>
              <div className="text-lg font-black">{cartCount} item(s)</div>
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(false)}
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/80 hover:bg-white/10"
            >
              Close
            </button>
          </div>

          <div className="flex h-[calc(100%-72px)] flex-col">
            <div className="flex-1 overflow-auto px-5 py-4">
              {cartLines.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
                  <div className="text-base font-bold">Your cart is empty</div>
                  <div className="mt-1 text-sm text-white/60">
                    Add products to see them here.
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartLines.map((l) => (
                    <div
                      key={l.productId}
                      className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/5 p-3"
                    >
                      <div className="relative h-14 w-14 overflow-hidden rounded-2xl">
                        <Image
                          src={l.product.imageUrl}
                          alt={l.product.name}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">
                          {l.product.name}
                        </div>
                        <div className="mt-0.5 text-sm text-white/70">
                          {formatPrice(l.product.priceCents)} •{" "}
                          <span className="text-white/50">{l.product.category}</span>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(l.productId, l.qty - 1)}
                            className="rounded-xl border border-white/10 bg-white/5 px-2 py-1 text-sm font-bold text-white/80 hover:bg-white/10"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <div className="min-w-9 text-center text-sm font-semibold">
                            {l.qty}
                          </div>
                          <button
                            type="button"
                            onClick={() => updateQty(l.productId, l.qty + 1)}
                            className="rounded-xl border border-white/10 bg-white/5 px-2 py-1 text-sm font-bold text-white/80 hover:bg-white/10"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => updateQty(l.productId, 0)}
                            className="ml-auto rounded-xl px-2 py-1 text-sm font-semibold text-white/60 hover:bg-white/5 hover:text-white"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <div className="text-right text-sm font-black">
                        {formatPrice(l.product.priceCents * l.qty)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-white/10 px-5 py-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Subtotal</span>
                  <span className="font-semibold">{formatPrice(subtotalCents)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Shipping</span>
                  <span className="font-semibold">
                    {shippingCents === 0 ? "Free" : formatPrice(shippingCents)}
                  </span>
                </div>
                <div className="h-px bg-white/10" />
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Total</span>
                  <span className="text-lg font-black">{formatPrice(totalCents)}</span>
                </div>
              </div>

              <button
                type="button"
                className="mt-4 w-full rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 px-4 py-3 text-sm font-semibold text-slate-950 shadow-[0_12px_30px_rgba(56,189,248,0.18)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={cartLines.length === 0}
                onClick={() => {
                  // UI only: checkout comes in later steps
                  alert("Checkout flow will be implemented in a later step.");
                }}
              >
                Proceed to checkout
              </button>

              <div className="mt-2 text-center text-xs text-white/50">
                Secure checkout UI pattern • Payments integration later
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
