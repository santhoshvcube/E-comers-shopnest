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

type SortKey = "Featured" | "PriceLow" | "PriceHigh" | "Rating";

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

function Pill({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "success" | "info";
}) {
  const toneClass =
    tone === "success"
      ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
      : tone === "info"
        ? "bg-sky-50 text-sky-800 ring-sky-200"
        : "bg-slate-50 text-slate-700 ring-slate-200";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${toneClass}`}>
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

  // Men (to reach 10 total)
  {
    id: "p-m-1",
    name: "CityCore Bomber Jacket",
    category: "Men",
    priceCents: 319900,
    rating: 4.5,
    reviewCount: 912,
    badge: "New",
    imageUrl:
      "https://images.unsplash.com/photo-1520975958225-12ad9160d81d?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-m-2",
    name: "Classic Oxford Shirt",
    category: "Men",
    priceCents: 129900,
    rating: 4.4,
    reviewCount: 1260,
    imageUrl:
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-m-3",
    name: "SlimFit Denim Jeans",
    category: "Men",
    priceCents: 189900,
    rating: 4.3,
    reviewCount: 804,
    badge: "Deal",
    imageUrl:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-m-4",
    name: "Everyday Leather Belt",
    category: "Men",
    priceCents: 59900,
    rating: 4.2,
    reviewCount: 560,
    imageUrl:
      "https://images.unsplash.com/photo-1622398925373-3f91b1e275c9?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-m-5",
    name: "TrailReady Hiking Shoes",
    category: "Men",
    priceCents: 279900,
    rating: 4.6,
    reviewCount: 1331,
    badge: "Bestseller",
    imageUrl:
      "https://images.unsplash.com/photo-1528701800489-20be9c6a5eea?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-m-6",
    name: "Minimal Analog Watch",
    category: "Men",
    priceCents: 249900,
    rating: 4.4,
    reviewCount: 977,
    imageUrl:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-m-7",
    name: "ActiveDry Training Tee",
    category: "Men",
    priceCents: 79900,
    rating: 4.3,
    reviewCount: 2033,
    badge: "Deal",
    imageUrl:
      "https://images.unsplash.com/photo-1520975958225-12ad9160d81d?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-m-8",
    name: "PolarShield Sunglasses",
    category: "Men",
    priceCents: 99900,
    rating: 4.1,
    reviewCount: 690,
    imageUrl:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-m-9",
    name: "Weekend Canvas Backpack",
    category: "Men",
    priceCents: 159900,
    rating: 4.2,
    reviewCount: 845,
    imageUrl:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=70",
  },

  // Women (to reach 10 total)
  {
    id: "p-w-1",
    name: "SoftKnit Oversized Sweater",
    category: "Women",
    priceCents: 169900,
    rating: 4.5,
    reviewCount: 1021,
    badge: "Bestseller",
    imageUrl:
      "https://images.unsplash.com/photo-1520975958225-12ad9160d81d?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-w-2",
    name: "Everyday Ballet Flats",
    category: "Women",
    priceCents: 139900,
    rating: 4.3,
    reviewCount: 880,
    imageUrl:
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-w-3",
    name: "Moonlight Midi Skirt",
    category: "Women",
    priceCents: 149900,
    rating: 4.2,
    reviewCount: 577,
    badge: "New",
    imageUrl:
      "https://images.unsplash.com/photo-1520974735194-6d474aece9bb?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-w-4",
    name: "PearlDrop Earrings",
    category: "Women",
    priceCents: 69900,
    rating: 4.4,
    reviewCount: 1340,
    imageUrl:
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-w-5",
    name: "CityWalk White Sneakers",
    category: "Women",
    priceCents: 219900,
    rating: 4.6,
    reviewCount: 2101,
    badge: "Deal",
    imageUrl:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-w-6",
    name: "SilkTouch Scarf",
    category: "Women",
    priceCents: 89900,
    rating: 4.1,
    reviewCount: 611,
    imageUrl:
      "https://images.unsplash.com/photo-1520975958225-12ad9160d81d?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-w-7",
    name: "Workday Blazer Coat",
    category: "Women",
    priceCents: 329900,
    rating: 4.4,
    reviewCount: 742,
    imageUrl:
      "https://images.unsplash.com/photo-1520975682030-1c6f1f41d7a1?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-w-8",
    name: "Luxe Crossbody Bag",
    category: "Women",
    priceCents: 199900,
    rating: 4.3,
    reviewCount: 965,
    badge: "Bestseller",
    imageUrl:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=70",
  },

  // Electronics (to reach 10 total)
  {
    id: "p-e-1",
    name: "PocketPower 20k mAh Power Bank",
    category: "Electronics",
    priceCents: 159900,
    rating: 4.6,
    reviewCount: 5420,
    badge: "Bestseller",
    imageUrl:
      "https://images.unsplash.com/photo-1603539947678-cd3954ed515d?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-e-2",
    name: "ChargeFast USB‑C 65W Adapter",
    category: "Electronics",
    priceCents: 39900,
    rating: 4.4,
    reviewCount: 2890,
    badge: "Deal",
    imageUrl:
      "https://images.unsplash.com/photo-1580915411954-282cb1b0d780?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-e-3",
    name: "SmartSpeaker Mini",
    category: "Electronics",
    priceCents: 499900,
    rating: 4.2,
    reviewCount: 1175,
    imageUrl:
      "https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-e-4",
    name: "UltraWide 34\" Monitor",
    category: "Electronics",
    priceCents: 2999900,
    rating: 4.5,
    reviewCount: 620,
    badge: "New",
    imageUrl:
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-e-5",
    name: "KeyFlow Mechanical Keyboard",
    category: "Electronics",
    priceCents: 249900,
    rating: 4.7,
    reviewCount: 1884,
    badge: "Bestseller",
    imageUrl:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-e-6",
    name: "Precision Wireless Mouse",
    category: "Electronics",
    priceCents: 129900,
    rating: 4.4,
    reviewCount: 2230,
    imageUrl:
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-e-7",
    name: "4K Action Camera Kit",
    category: "Electronics",
    priceCents: 1899900,
    rating: 4.3,
    reviewCount: 903,
    badge: "Deal",
    imageUrl:
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-e-8",
    name: "TrueWireless Earbuds",
    category: "Electronics",
    priceCents: 179900,
    rating: 4.2,
    reviewCount: 3110,
    imageUrl:
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-e-9",
    name: "Wi‑Fi 6 Mesh Router (2‑Pack)",
    category: "Electronics",
    priceCents: 2199900,
    rating: 4.5,
    reviewCount: 771,
    imageUrl:
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?auto=format&fit=crop&w=1200&q=70",
  },

  // Home (to reach 10 total)
  {
    id: "p-h-1",
    name: "Bamboo Bath Towel Set",
    category: "Home",
    priceCents: 109900,
    rating: 4.4,
    reviewCount: 1402,
    badge: "Deal",
    imageUrl:
      "https://images.unsplash.com/photo-1582582494700-0b539b69cc2f?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-h-2",
    name: "AromaMist Essential Diffuser",
    category: "Home",
    priceCents: 99900,
    rating: 4.3,
    reviewCount: 902,
    imageUrl:
      "https://images.unsplash.com/photo-1544807031-3e2b7d3b62c6?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-h-3",
    name: "Stoneware Dinner Plate Set",
    category: "Home",
    priceCents: 149900,
    rating: 4.2,
    reviewCount: 515,
    imageUrl:
      "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-h-4",
    name: "CozyThrow Blanket",
    category: "Home",
    priceCents: 119900,
    rating: 4.6,
    reviewCount: 2311,
    badge: "Bestseller",
    imageUrl:
      "https://images.unsplash.com/photo-1616596876624-3db9d92a4c08?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-h-5",
    name: "Kitchen Pro Knife Set",
    category: "Home",
    priceCents: 199900,
    rating: 4.4,
    reviewCount: 1320,
    imageUrl:
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-h-6",
    name: "Smart Storage Organizer Kit",
    category: "Home",
    priceCents: 89900,
    rating: 4.1,
    reviewCount: 980,
    imageUrl:
      "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-h-7",
    name: "Indoor Plant Starter Set",
    category: "Home",
    priceCents: 129900,
    rating: 4.3,
    reviewCount: 702,
    badge: "New",
    imageUrl:
      "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-h-8",
    name: "Ergo Lounge Cushion",
    category: "Home",
    priceCents: 79900,
    rating: 4.2,
    reviewCount: 611,
    imageUrl:
      "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-h-9",
    name: "Modern Wall Clock",
    category: "Home",
    priceCents: 69900,
    rating: 4.3,
    reviewCount: 844,
    imageUrl:
      "https://images.unsplash.com/photo-1504548840739-580b10ae7715?auto=format&fit=crop&w=1200&q=70",
  },

  // Beauty (to reach 10 total)
  {
    id: "p-b-1",
    name: "HydraBoost Moisturizer",
    category: "Beauty",
    priceCents: 79900,
    rating: 4.5,
    reviewCount: 4211,
    badge: "Bestseller",
    imageUrl:
      "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-b-2",
    name: "Vitamin C Brightening Serum",
    category: "Beauty",
    priceCents: 99900,
    rating: 4.4,
    reviewCount: 3108,
    imageUrl:
      "https://images.unsplash.com/photo-1620916566399-39d54b3a6d64?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-b-3",
    name: "Gentle Foaming Face Cleanser",
    category: "Beauty",
    priceCents: 59900,
    rating: 4.2,
    reviewCount: 2200,
    badge: "Deal",
    imageUrl:
      "https://images.unsplash.com/photo-1612810806563-4cb8265a23d1?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-b-4",
    name: "SPF 50 Daily Sunscreen",
    category: "Beauty",
    priceCents: 89900,
    rating: 4.6,
    reviewCount: 2780,
    badge: "Bestseller",
    imageUrl:
      "https://images.unsplash.com/photo-1612810806563-4cb8265a23d1?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-b-5",
    name: "GlowTint Lip Balm",
    category: "Beauty",
    priceCents: 39900,
    rating: 4.1,
    reviewCount: 1590,
    imageUrl:
      "https://images.unsplash.com/photo-1585232351009-aa87416fca90?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-b-6",
    name: "Keratin Repair Shampoo",
    category: "Beauty",
    priceCents: 69900,
    rating: 4.3,
    reviewCount: 1882,
    imageUrl:
      "https://images.unsplash.com/photo-1612810806563-4cb8265a23d1?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-b-7",
    name: "SalonSmooth Conditioner",
    category: "Beauty",
    priceCents: 69900,
    rating: 4.2,
    reviewCount: 1422,
    imageUrl:
      "https://images.unsplash.com/photo-1612810806563-4cb8265a23d1?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-b-8",
    name: "Aloe Calm Face Mask Pack",
    category: "Beauty",
    priceCents: 49900,
    rating: 4.4,
    reviewCount: 980,
    badge: "New",
    imageUrl:
      "https://images.unsplash.com/photo-1612810806563-4cb8265a23d1?auto=format&fit=crop&w=1200&q=70",
  },
  {
    id: "p-b-9",
    name: "NailCare Manicure Set",
    category: "Beauty",
    priceCents: 89900,
    rating: 4.2,
    reviewCount: 650,
    imageUrl:
      "https://images.unsplash.com/photo-1512207846876-bb54ef5051ee?auto=format&fit=crop&w=1200&q=70",
  },
];

export default function ShopNestUI() {
  const [query, setQuery] = useState<string>("");
  const [category, setCategory] = useState<Category>("All");
  const [sort, setSort] = useState<SortKey>("Featured");
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const [cart, setCart] = useState<CartLine[]>([{ productId: "p-3", qty: 1 }]);

  const categoryCounts = useMemo(() => {
    const counts: Record<Exclude<Category, "All">, number> = {
      Men: 0,
      Women: 0,
      Electronics: 0,
      Home: 0,
      Beauty: 0,
    };
    for (const p of PRODUCTS) counts[p.category] += 1;
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchesCategory = category === "All" ? true : p.category === category;
      const matchesQuery = q.length === 0 ? true : p.name.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      if (sort === "PriceLow") return a.priceCents - b.priceCents;
      if (sort === "PriceHigh") return b.priceCents - a.priceCents;
      if (sort === "Rating") return b.rating - a.rating;
      // Featured: prioritize badge, then rating, then reviews
      const score = (p: Product) =>
        (p.badge === "Bestseller" ? 3 : p.badge === "Deal" ? 2 : p.badge === "New" ? 1 : 0) * 1000 +
        p.rating * 100 +
        Math.log10(p.reviewCount + 1) * 10;
      return score(b) - score(a);
    });
    return copy;
  }, [filtered, sort]);

  const cartCount = useMemo(() => cart.reduce((sum, l) => sum + l.qty, 0), [cart]);

  const cartLines = useMemo(() => {
    const byId = new Map(PRODUCTS.map((p) => [p.id, p] as const));
    return cart
      .map((l) => {
        const product = byId.get(l.productId);
        if (!product) return null;
        return { ...l, product };
      })
      .filter((x): x is { productId: string; qty: number; product: Product } => Boolean(x));
  }, [cart]);

  const subtotalCents = useMemo(
    () => cartLines.reduce((sum, l) => sum + l.product.priceCents * l.qty, 0),
    [cartLines]
  );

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
    setToast("Added to cart");
    window.clearTimeout((addToCart as unknown as { _t?: number })._t);
    (addToCart as unknown as { _t?: number })._t = window.setTimeout(() => setToast(null), 1600);
  }

  function updateQty(productId: string, nextQty: number) {
    setCart((prev) => {
      if (nextQty <= 0) return prev.filter((l) => l.productId !== productId);
      return prev.map((l) => (l.productId === productId ? { ...l, qty: nextQty } : l));
    });
  }

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900">
      {/* Backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(900px_520px_at_50%_0%,rgba(56,189,248,0.25),rgba(99,102,241,0.18),transparent_70%)]" />
        <div className="absolute inset-x-0 top-[320px] h-[560px] bg-[radial-gradient(800px_520px_at_20%_20%,rgba(16,185,129,0.14),transparent_60%)]" />
        <div className="absolute inset-x-0 top-[640px] h-[560px] bg-[radial-gradient(900px_520px_at_80%_0%,rgba(168,85,247,0.14),transparent_65%)]" />
      </div>

      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:py-4">
          <a href="#" className="flex items-center gap-2 rounded-xl px-2 py-1" aria-label="ShopNest Home">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-fuchsia-500 shadow-[0_16px_50px_rgba(79,70,229,0.18)]">
              <span className="text-sm font-black text-white">SN</span>
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-wide text-slate-900">ShopNest</div>
              <div className="text-[11px] text-slate-600">Fast checkout • Live tracking</div>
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
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex flex-1 items-center justify-end gap-2 sm:gap-3">
            <div className="relative hidden w-full max-w-md sm:block">
              <div className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-slate-400">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <path d="M10 18a8 8 0 1 1 5.293-14.293A8 8 0 0 1 10 18Zm11 3-6-6 1.414-1.414 6 6L21 21Z" />
                </svg>
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, brands and more…"
                className="w-full rounded-2xl border border-slate-200 bg-white px-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none shadow-sm focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
              aria-label="Open cart"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-800" fill="currentColor" aria-hidden="true">
                <path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM6.2 6h15.3a1 1 0 0 1 .98 1.2l-1.5 7a1 1 0 0 1-.98.8H8a1 1 0 0 1-.97-.76L5.28 3.5H2a1 1 0 1 1 0-2h4a1 1 0 0 1 .97.76L7.75 6Z" />
              </svg>
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-indigo-600 px-1 text-[11px] font-black text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              className="hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-sky-600 to-fuchsia-600 px-3 py-2 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(79,70,229,0.18)] hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 sm:inline-flex"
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
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none shadow-sm focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
          />
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:pt-12">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          {/* Hero + filters */}
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-[0_30px_90px_rgba(15,23,42,0.10)]">
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-sky-200/60 blur-3xl" />
            <div className="pointer-events-none absolute -left-20 bottom-[-60px] h-64 w-64 rounded-full bg-fuchsia-200/50 blur-3xl" />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  New catalog • Checkout-ready UX • Tracking UI
                </div>
                <h1 className="mt-3 text-balance text-3xl font-black tracking-tight sm:text-4xl">
                  Premium shopping,{" "}
                  <span className="bg-gradient-to-r from-indigo-600 via-sky-600 to-fuchsia-600 bg-clip-text text-transparent">
                    designed to convert
                  </span>
                  .
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                  A modern storefront with fast search, delightful product cards, and a cart flow built
                  for a production-ready checkout experience.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Pill tone="success">Free delivery over {formatPrice(499900)}</Pill>
                  <Pill tone="info">Easy returns</Pill>
                  <Pill>24×7 support</Pill>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:items-end">
                <div className="text-xs font-semibold text-slate-600">Sort by</div>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none shadow-sm hover:bg-slate-50 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 sm:w-56"
                >
                  <option value="Featured">Featured</option>
                  <option value="PriceLow">Price: Low → High</option>
                  <option value="PriceHigh">Price: High → Low</option>
                  <option value="Rating">Top Rated</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-2">
                {(Array.from(["All", "Men", "Women", "Electronics", "Home", "Beauty"]) as Category[]).map(
                  (c) => {
                    const active = c === category;
                    const count =
                      c === "All"
                        ? PRODUCTS.length
                        : categoryCounts[c as Exclude<Category, "All">] ?? 0;

                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCategory(c)}
                        className={[
                          "group rounded-2xl px-3 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40",
                          active
                            ? "bg-slate-900 text-white"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                        ].join(" ")}
                        aria-pressed={active}
                      >
                        <span className="inline-flex items-center gap-2">
                          {c}
                          <span
                            className={[
                              "rounded-full px-2 py-0.5 text-[11px] font-black",
                              active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-600",
                            ].join(" ")}
                          >
                            {count}
                          </span>
                        </span>
                      </button>
                    );
                  }
                )}
              </div>

              <div className="sm:ml-auto">
                <button
                  type="button"
                  className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 via-sky-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(79,70,229,0.18)] hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 sm:w-auto"
                  onClick={() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" })}
                >
                  Browse products
                </button>
              </div>
            </div>
          </div>

          {/* Summary card */}
          <aside className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-700">Today’s Highlights</div>
                <div className="mt-1 text-2xl font-black">Top picks for you</div>
                <div className="mt-2 text-sm text-slate-600">
                  Curated discovery + cart patterns. Next step: full checkout and orders.
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-indigo-600" fill="currentColor" aria-hidden="true">
                  <path d="M3 13a9 9 0 1 1 18 0v8a1 1 0 0 1-1 1h-3v-7h-2v7H9v-7H7v7H4a1 1 0 0 1-1-1v-8Z" />
                </svg>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              {[
                {
                  title: "Fast, modern UI",
                  desc: "Premium layout + responsive interactions",
                  tone: "bg-sky-50 text-sky-900 ring-sky-200",
                },
                {
                  title: "Checkout-ready flow",
                  desc: "Address → Delivery → Payment → Place order",
                  tone: "bg-indigo-50 text-indigo-900 ring-indigo-200",
                },
                {
                  title: "Delivery tracking UX",
                  desc: "Timeline states + order details view",
                  tone: "bg-emerald-50 text-emerald-900 ring-emerald-200",
                },
              ].map((x) => (
                <div key={x.title} className={`rounded-2xl p-4 ring-1 ${x.tone}`}>
                  <div className="text-sm font-bold">{x.title}</div>
                  <div className="mt-1 text-sm opacity-90">{x.desc}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Cart subtotal</span>
                <span className="font-semibold">{formatPrice(subtotalCents)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-slate-600">Shipping</span>
                <span className="font-semibold">{shippingCents === 0 ? "Free" : formatPrice(shippingCents)}</span>
              </div>
              <div className="mt-3 h-px bg-slate-200" />
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-slate-600">Total</span>
                <span className="text-lg font-black">{formatPrice(totalCents)}</span>
              </div>
              <button
                type="button"
                className="mt-4 w-full rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
                onClick={() => setCartOpen(true)}
              >
                Review cart
              </button>
            </div>
          </aside>
        </div>

        {/* Deals */}
        <div id="deals" className="mt-10">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900">Deals you’ll love</h2>
              <p className="text-sm text-slate-600">Limited-time picks with great value.</p>
            </div>
            <a
              href="#shop"
              className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
            >
              View all →
            </a>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {[
              { title: "Free shipping", desc: `On orders over ${formatPrice(499900)}`, badge: "Limited" },
              { title: "Extra 10% off", desc: "On select electronics", badge: "Today" },
              { title: "Beauty essentials", desc: "Best sellers restocked", badge: "Hot" },
            ].map((c) => (
              <div
                key={c.title}
                className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_70px_rgba(15,23,42,0.08)]"
              >
                <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-sky-200/60 blur-2xl" />
                <div className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1 text-xs font-black text-slate-700 ring-1 ring-slate-200">
                  {c.badge}
                </div>
                <div className="mt-3 text-lg font-black">{c.title}</div>
                <div className="mt-1 text-sm text-slate-600">{c.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Product grid */}
        <div id="shop" className="mt-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900">Popular products</h2>
              <p className="text-sm text-slate-600">Search, filter, sort, and add to cart.</p>
            </div>

            <div className="text-sm text-slate-600">
              Showing <span className="font-semibold text-slate-900">{sorted.length}</span> of{" "}
              <span className="font-semibold text-slate-900">{PRODUCTS.length}</span>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((p) => (
              <article
                key={p.id}
                className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_30px_90px_rgba(15,23,42,0.12)]"
              >
                <div className="relative h-48 w-full">
                  <Image
                    src={p.imageUrl}
                    alt={p.name}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    priority={false}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white/0 via-white/0 to-white/0" />
                  <div className="absolute left-3 top-3 flex items-center gap-2">
                    <span className="rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold text-slate-800 ring-1 ring-black/5 backdrop-blur">
                      {p.category}
                    </span>
                    {p.badge && (
                      <span className="rounded-full bg-indigo-600/90 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-black/5 backdrop-blur">
                        {p.badge}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 text-slate-900">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold leading-tight">{p.name}</h3>
                    <div className="shrink-0 rounded-2xl bg-slate-50 px-3 py-1.5 text-sm font-black text-slate-900 ring-1 ring-slate-200">
                      {formatPrice(p.priceCents)}
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-3 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Stars rating={p.rating} />
                      <span className="font-semibold text-slate-800">{p.rating.toFixed(1)}</span>
                      <span className="text-slate-400">({p.reviewCount})</span>
                    </div>
                    <span className="text-slate-500">Fast delivery</span>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      className="flex-1 rounded-2xl bg-gradient-to-r from-indigo-600 via-sky-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(79,70,229,0.18)] hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
                      onClick={() => addToCart(p.id)}
                    >
                      Add to cart
                    </button>
                    <button
                      type="button"
                      className="rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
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

        {/* Placeholder sections for later */}
        <div id="orders" className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_70px_rgba(15,23,42,0.06)]">
          <div className="text-lg font-black text-slate-900">Orders</div>
          <div className="mt-1 text-sm text-slate-600">
            Next step will add: Orders page + Order details + Delivery tracking timeline.
          </div>
        </div>

        <div id="support" className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_70px_rgba(15,23,42,0.06)]">
          <div className="text-lg font-black text-slate-900">Support</div>
          <div className="mt-1 text-sm text-slate-600">
            24×7 help center UI pattern (backend wiring later).
          </div>
        </div>

        <footer className="mt-14 border-t border-slate-200 pt-8 text-slate-600">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm">
              <span className="font-semibold text-slate-900">ShopNest</span> • Modern storefront UI (backend next)
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              <a className="rounded-xl px-3 py-2 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40" href="#deals">
                Deals
              </a>
              <a className="rounded-xl px-3 py-2 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40" href="#orders">
                Orders
              </a>
              <a className="rounded-xl px-3 py-2 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40" href="#support">
                Support
              </a>
            </div>
          </div>
        </footer>
      </section>

      {/* Toast */}
      <div
        className={[
          "pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 transition",
          toast ? "opacity-100" : "opacity-0",
        ].join(" ")}
        aria-hidden={!toast}
      >
        <div className="rounded-2xl border border-slate-200 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-[0_18px_60px_rgba(15,23,42,0.18)] backdrop-blur">
          {toast ?? ""}
        </div>
      </div>

      {/* Cart drawer */}
      <div
        className={["fixed inset-0 z-40 transition", cartOpen ? "pointer-events-auto" : "pointer-events-none"].join(" ")}
        aria-hidden={!cartOpen}
      >
        <div
          className={[
            "absolute inset-0 bg-slate-900/30 backdrop-blur-sm transition-opacity",
            cartOpen ? "opacity-100" : "opacity-0",
          ].join(" ")}
          onClick={() => setCartOpen(false)}
        />
        <aside
          className={[
            "absolute right-0 top-0 h-full w-full max-w-md border-l border-slate-200 bg-white text-slate-900 shadow-[0_40px_120px_rgba(15,23,42,0.22)] transition-transform",
            cartOpen ? "translate-x-0" : "translate-x-full",
          ].join(" ")}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <div className="text-sm font-semibold text-slate-700">Your cart</div>
              <div className="text-lg font-black">{cartCount} item(s)</div>
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(false)}
              className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
            >
              Close
            </button>
          </div>

          <div className="flex h-[calc(100%-72px)] flex-col">
            <div className="flex-1 overflow-auto px-5 py-4">
              {cartLines.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                  <div className="text-base font-bold text-slate-900">Your cart is empty</div>
                  <div className="mt-1 text-sm text-slate-600">Add products to see them here.</div>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartLines.map((l) => (
                    <div key={l.productId} className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
                      <div className="relative h-14 w-14 overflow-hidden rounded-2xl ring-1 ring-slate-200">
                        <Image src={l.product.imageUrl} alt={l.product.name} fill className="object-cover" sizes="56px" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-slate-900">{l.product.name}</div>
                        <div className="mt-0.5 text-sm text-slate-600">
                          {formatPrice(l.product.priceCents)} •{" "}
                          <span className="text-slate-500">{l.product.category}</span>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(l.productId, l.qty - 1)}
                            className="rounded-xl border border-slate-200 bg-white px-2 py-1 text-sm font-bold text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <div className="min-w-9 text-center text-sm font-semibold text-slate-900">{l.qty}</div>
                          <button
                            type="button"
                            onClick={() => updateQty(l.productId, l.qty + 1)}
                            className="rounded-xl border border-slate-200 bg-white px-2 py-1 text-sm font-bold text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => updateQty(l.productId, 0)}
                            className="ml-auto rounded-xl px-2 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <div className="text-right text-sm font-black text-slate-900">{formatPrice(l.product.priceCents * l.qty)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 px-5 py-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-semibold text-slate-900">{formatPrice(subtotalCents)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Shipping</span>
                  <span className="font-semibold text-slate-900">{shippingCents === 0 ? "Free" : formatPrice(shippingCents)}</span>
                </div>
                <div className="h-px bg-slate-200" />
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Total</span>
                  <span className="text-lg font-black text-slate-900">{formatPrice(totalCents)}</span>
                </div>
              </div>

              <button
                type="button"
                className="mt-4 w-full rounded-2xl bg-gradient-to-r from-indigo-600 via-sky-600 to-fuchsia-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(79,70,229,0.18)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
                disabled={cartLines.length === 0}
                onClick={() => alert("Checkout flow will be implemented in the next step.")}
              >
                Proceed to checkout
              </button>

              <div className="mt-2 text-center text-xs text-slate-500">
                Next: full checkout UI • Orders • Tracking
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
