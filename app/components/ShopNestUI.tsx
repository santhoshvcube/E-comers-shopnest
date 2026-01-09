"use client";

import Image from "next/image";
import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  ShoppingCart, 
  Star, 
  Heart, 
  X, 
  Plus, 
  Minus, 
  ChevronRight, 
  ShoppingBag,
  Truck,
  ShieldCheck,
  Clock,
  Menu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Database } from "@/database.types";

type Product = Database["public"]["Tables"]["products"]["Row"];
type Order = Database["public"]["Tables"]["orders"]["Row"] & {
  order_items: (Database["public"]["Tables"]["order_items"]["Row"] & {
    products: Product | null;
  })[];
};

type Category = "All" | "Men" | "Women" | "Electronics" | "Home" | "Beauty";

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
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={cn(
            "fill-current",
            i < Math.floor(rating) ? "text-amber-400" : "text-slate-200"
          )}
        />
      ))}
    </div>
  );
}

function Badge({ children, variant = "default" }: { children: React.ReactNode, variant?: "default" | "indigo" | "emerald" | "amber" }) {
  const variants = {
    default: "bg-slate-100 text-slate-700 ring-slate-200",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset", variants[variant])}>
      {children}
    </span>
  );
}

export default function ShopNestUI() {
  const supabase = createClient();
  const [products, setProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "Men" as Category,
    price_cents: 0,
    image_url: "",
    badge: ""
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [view, setView] = useState<"shop" | "orders">("shop");
  const [query, setQuery] = useState<string>("");
  const [category, setCategory] = useState<Category>("All");
  const [sort, setSort] = useState<SortKey>("Featured");
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [cart, setCart] = useState<CartLine[]>([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("shopnest_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart", e);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("shopnest_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      // Fetch products regardless of auth status
      const { data: productsData, error } = await supabase
        .from("products")
        .select("*");
      
      if (error) {
        console.error("Error fetching products:", error);
      }
      
      if (productsData && productsData.length > 0) {
        setProducts(productsData);
      } else {
        // Expanded fallback to 30+ products for immediate visibility
        const fallbackProducts: Product[] = [
          { id: "1", name: "boAt Rockerz 450", category: "Electronics", price_cents: 149900, rating: 4.3, review_count: 15420, badge: "Bestseller", image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "2", name: "Peter England Shirt", category: "Men", price_cents: 129900, rating: 4.1, review_count: 4500, badge: "Bestseller", image_url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "3", name: "BIBA Printed Kurta", category: "Women", price_cents: 189900, rating: 4.2, review_count: 3400, badge: "Bestseller", image_url: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "4", name: "Samsung Galaxy Buds2", category: "Electronics", price_cents: 1499900, rating: 4.6, review_count: 3200, badge: "Premium", image_url: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "5", name: "Nike Air Max", category: "Men", price_cents: 899500, rating: 4.8, review_count: 600, badge: "Premium", image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "6", name: "Gentle Skin Cleanser", category: "Beauty", price_cents: 33000, rating: 4.6, review_count: 25000, badge: "Bestseller", image_url: "https://images.unsplash.com/photo-1556227702-d1e4e7b5c232?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "7", name: "Milton Bottle 1L", category: "Home", price_cents: 109900, rating: 4.5, review_count: 15000, badge: "Bestseller", image_url: "https://images.unsplash.com/photo-1602143303410-7199d1135651?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "8", name: "OnePlus Nord Buds", category: "Electronics", price_cents: 299900, rating: 4.4, review_count: 8210, badge: "New", image_url: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "9", name: "Levis 511 Jeans", category: "Men", price_cents: 259900, rating: 4.4, review_count: 3200, badge: null, image_url: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "10", name: "Vero Moda Dress", category: "Women", price_cents: 249900, rating: 4.3, review_count: 1200, badge: "New", image_url: "https://images.unsplash.com/photo-1539008835154-33321e17c76a?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "11", name: "Lakme Foundation", category: "Beauty", price_cents: 75000, rating: 4.2, review_count: 12000, badge: null, image_url: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "12", name: "Prestige Cookware", category: "Home", price_cents: 249900, rating: 4.4, review_count: 8900, badge: null, image_url: "https://images.unsplash.com/photo-1593618998160-e34014e67546?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "13", name: "Sony WH-1000XM5", category: "Electronics", price_cents: 2999000, rating: 4.9, review_count: 850, badge: "Bestseller", image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "14", name: "Adidas Running Shoes", category: "Men", price_cents: 349900, rating: 4.5, review_count: 1200, badge: "New", image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "15", name: "Lavie Handbag", category: "Women", price_cents: 199900, rating: 4.1, review_count: 5600, badge: "Deal", image_url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "16", name: "Neutrogena Gel", category: "Beauty", price_cents: 95000, rating: 4.5, review_count: 8900, badge: "New", image_url: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "17", name: "Philips LED Bulb", category: "Home", price_cents: 49900, rating: 4.5, review_count: 56000, badge: "Bestseller", image_url: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "18", name: "Logitech Mouse", category: "Electronics", price_cents: 59900, rating: 4.2, review_count: 45000, badge: "Deal", image_url: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "19", name: "Puma T-shirt", category: "Men", price_cents: 89900, rating: 4.2, review_count: 5600, badge: "Deal", image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "20", name: "Fossil Watch", category: "Women", price_cents: 799500, rating: 4.7, review_count: 450, badge: "Premium", image_url: "https://images.unsplash.com/photo-1508685096489-7aac291ba597?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "21", name: "Biotique Shampoo", category: "Beauty", price_cents: 29900, rating: 4.1, review_count: 23000, badge: "Deal", image_url: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "22", name: "Electric Kettle", category: "Home", price_cents: 69900, rating: 4.2, review_count: 45000, badge: "Deal", image_url: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "23", name: "JBL Flip 6", category: "Electronics", price_cents: 1199900, rating: 4.7, review_count: 2100, badge: "New", image_url: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "24", name: "Wildcraft Backpack", category: "Men", price_cents: 159900, rating: 4.3, review_count: 12000, badge: null, image_url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "25", name: "FabIndia Saree", category: "Women", price_cents: 599000, rating: 4.5, review_count: 230, badge: "New", image_url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "26", name: "Revitalift Serum", category: "Beauty", price_cents: 59900, rating: 4.4, review_count: 15000, badge: null, image_url: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "27", name: "Memory Foam Pillow", category: "Home", price_cents: 129900, rating: 4.5, review_count: 3400, badge: null, image_url: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "28", name: "TP-Link Router", category: "Electronics", price_cents: 249900, rating: 4.3, review_count: 5600, badge: null, image_url: "https://images.unsplash.com/photo-1567581935884-3349723552ca?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "29", name: "Ray-Ban Aviator", category: "Men", price_cents: 549000, rating: 4.7, review_count: 2300, badge: "Premium", image_url: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1200&q=70", created_at: null },
          { id: "30", name: "Titan Raga Watch", category: "Women", price_cents: 449500, rating: 4.6, review_count: 1200, badge: "Bestseller", image_url: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=70", created_at: null }
        ];
        setProducts(fallbackProducts);
      }
      setLoading(false);
    }
    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        // Re-fetch products when user logs in
        supabase.from("products").select("*").then(({ data }) => {
          if (data) setProducts(data);
        });
        fetchOrders(session.user.id);
      } else {
        setOrders([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchOrders(userId: string) {
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*, products(*))")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (data) setOrders(data as any);
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    
    if (authMode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            mobile_number: mobileNumber,
          }
        }
      });
      if (error) alert(error.message);
      else {
        setToast("Registration successful! Please check your email to confirm your account before logging in.");
        setAuthMode(null);
        // Clear form
        setEmail("");
        setPassword("");
        setFullName("");
        setMobileNumber("");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        if (error.message.toLowerCase().includes("confirm")) {
          alert("Please confirm your email address before logging in. Check your inbox for a confirmation link.");
        } else {
          alert(error.message);
        }
      } else {
        setAuthMode(null);
        setEmail("");
        setPassword("");
      }
    }
    setAuthLoading(false);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setUser(null);
    setOrders([]);
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setAuthMode("login");
      return;
    }

    const { data, error } = await supabase
      .from("products")
      .insert([
        {
          name: newProduct.name,
          category: newProduct.category,
          price_cents: Math.round(newProduct.price_cents * 100),
          image_url: newProduct.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=70",
          badge: newProduct.badge || null,
          rating: 4.5,
          review_count: 0,
        },
      ])
      .select();

    if (error) {
      alert("Failed to add product: " + error.message);
    } else {
      setToast("Product added successfully!");
      setAddProductOpen(false);
      setNewProduct({ name: "", category: "Men", price_cents: 0, image_url: "", badge: "" });
      // Refresh products
      const { data: productsData } = await supabase.from("products").select("*");
      if (productsData) setProducts(productsData);
    }
  }

  async function handleCheckout() {
    if (!user) {
      setAuthMode("login");
      setCartOpen(false);
      return;
    }

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        total_cents: totalCents,
        shipping_address: { address: "123 Demo St", city: "Tech City" },
        status: "processing",
      })
      .select()
      .single();

    if (orderError) {
      alert("Checkout failed: " + orderError.message);
      return;
    }

    const orderItems = cartLines.map((l) => ({
      order_id: order.id,
      product_id: l.productId,
      quantity: l.qty,
      price_at_purchase_cents: l.product.price_cents,
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);

    if (itemsError) {
      alert("Failed to save order items: " + itemsError.message);
    } else {
      setToast("Order placed successfully!");
      setCart([]);
      setCartOpen(false);
      fetchOrders(user.id);
      setView("orders");
    }
  }

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = category === "All" ? true : p.category === category;
      const matchesQuery = q.length === 0 ? true : p.name.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [query, category, products]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      if (sort === "PriceLow") return a.price_cents - b.price_cents;
      if (sort === "PriceHigh") return b.price_cents - a.price_cents;
      if (sort === "Rating") return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      return 0;
    });
    return copy;
  }, [filtered, sort]);

  const cartCount = useMemo(() => cart.reduce((sum, l) => sum + l.qty, 0), [cart]);

  const cartLines = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p] as const));
    return cart
      .map((l) => {
        const product = byId.get(l.productId);
        if (!product) return null;
        return { ...l, product };
      })
      .filter((x): x is { productId: string; qty: number; product: Product } => Boolean(x));
  }, [cart, products]);

  const subtotalCents = useMemo(
    () => cartLines.reduce((sum, l) => sum + l.product.price_cents * l.qty, 0),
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
    setTimeout(() => setToast(null), 2000);
  }

  function updateQty(productId: string, nextQty: number) {
    setCart((prev) => {
      if (nextQty <= 0) return prev.filter((l) => l.productId !== productId);
      return prev.map((l) => (l.productId === productId ? { ...l, qty: nextQty } : l));
    });
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="h-12 w-12 rounded-full border-4 border-indigo-600 border-t-transparent" 
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Auth Modal */}
      <AnimatePresence>
        {authMode && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAuthMode(null)}
              className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-[70] flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl border border-slate-100 pointer-events-auto">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black text-slate-900">
                    {authMode === "login" ? "Welcome Back" : "Create Account"}
                  </h2>
                  <button onClick={() => setAuthMode(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>
                <form onSubmit={handleAuth} className="space-y-4">
                  {authMode === "register" && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Full Name</label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Mobile Number</label>
                        <input
                          type="tel"
                          required
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value)}
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                          placeholder="+91 98765 43210"
                        />
                      </div>
                    </>
                  )}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                      placeholder="name@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Password</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                  <button
                    disabled={authLoading}
                    className="w-full rounded-2xl bg-indigo-600 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-100 transition-all hover:bg-indigo-700 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
                  >
                    {authLoading ? "Processing..." : authMode === "login" ? "Sign In" : "Register"}
                  </button>
                </form>
                <div className="mt-6 text-center">
                  <button
                    onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
                    className="text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors"
                  >
                    {authMode === "login" ? "Don't have an account? Register" : "Already have an account? Sign In"}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add Product Modal */}
      <AnimatePresence>
        {addProductOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAddProductOpen(false)}
              className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 z-[70] w-full max-w-md -translate-x-1/2 -translate-y-1/2 px-4"
            >
              <div className="rounded-[2.5rem] bg-white p-8 shadow-2xl border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black text-slate-900">Add New Product</h2>
                  <button onClick={() => setAddProductOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>
                <form onSubmit={handleAddProduct} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Product Name</label>
                    <input
                      type="text"
                      required
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                      placeholder="e.g. Wireless Earbuds"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Category</label>
                      <select
                        value={newProduct.category}
                        onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value as Category })}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                      >
                        {["Men", "Women", "Electronics", "Home", "Beauty"].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Price (INR)</label>
                      <input
                        type="number"
                        required
                        value={newProduct.price_cents || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, price_cents: Number(e.target.value) })}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                        placeholder="999"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Image URL</label>
                    <input
                      type="url"
                      value={newProduct.image_url}
                      onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Badge (Optional)</label>
                    <input
                      type="text"
                      value={newProduct.badge}
                      onChange={(e) => setNewProduct({ ...newProduct, badge: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                      placeholder="e.g. New, Bestseller"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-indigo-600 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-100 transition-all hover:bg-indigo-700 hover:-translate-y-0.5 active:translate-y-0"
                  >
                    Add Product
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[120px]" />
        <div className="absolute top-[20%] -right-[5%] w-[30%] h-[30%] rounded-full bg-sky-500/5 blur-[100px]" />
        <div className="absolute bottom-[10%] left-[20%] w-[25%] h-[25%] rounded-full bg-fuchsia-500/5 blur-[100px]" />
      </div>

      <header 
        className={cn(
          "sticky top-0 z-40 transition-all duration-300",
          isScrolled ? "bg-white/80 backdrop-blur-xl border-b border-slate-200/50 py-2 shadow-sm" : "bg-transparent py-4"
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <button onClick={() => setView("shop")} className="flex items-center gap-2.5 group">
              <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-indigo-600 shadow-lg shadow-indigo-200 transition-transform group-hover:scale-105">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-indigo-700" />
                <ShoppingBag className="absolute inset-0 m-auto h-5 w-5 text-white" />
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-lg font-bold tracking-tight text-slate-900">ShopNest</span>
                <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Premium Store</p>
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-6 mx-8">
              <button onClick={() => setView("shop")} className={cn("text-sm font-bold transition-colors", view === "shop" ? "text-indigo-600" : "text-slate-500 hover:text-slate-900")}>Shop</button>
              <button onClick={() => setView("orders")} className={cn("text-sm font-bold transition-colors", view === "orders" ? "text-indigo-600" : "text-slate-500 hover:text-slate-900")}>Orders</button>
            </nav>

            <div className="flex-1 max-w-xl hidden md:block">
              <div className="relative group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 transition-colors group-focus-within:text-indigo-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for products..."
                  className="w-full rounded-full border border-slate-200 bg-white/50 py-2.5 pl-10 pr-4 text-sm outline-none transition-all focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors md:hidden">
                <Search size={20} />
              </button>
              
              {user && (
                <button
                  onClick={() => setAddProductOpen(true)}
                  className="hidden lg:flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm transition-all hover:bg-emerald-100 active:scale-95"
                >
                  <Plus size={18} />
                  <span>Sell</span>
                </button>
              )}

              <button
                onClick={() => setCartOpen(true)}
                className="group relative flex items-center gap-2 rounded-full bg-white border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50/30 active:scale-95"
              >
                <ShoppingCart size={18} className="text-slate-600 group-hover:text-indigo-600 transition-colors" />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </button>

              {user ? (
                <div className="flex items-center gap-3">
                  <div className="hidden sm:block text-right">
                    <p className="text-xs font-bold text-slate-900">{user.email}</p>
                    <button onClick={handleSignOut} className="text-[10px] font-bold text-rose-500 uppercase tracking-wider hover:text-rose-600">Sign Out</button>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                    {user.email?.[0].toUpperCase()}
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => setAuthMode("login")} 
                  className="hidden sm:flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-sm font-bold text-white transition-all hover:bg-slate-800 active:scale-95"
                >
                  Sign In
                </button>
              )}
              
              <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors sm:hidden">
                <Menu size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {view === "shop" ? (
          <>
            {/* Hero Section */}
            <section className="relative mb-12 overflow-hidden rounded-[2.5rem] bg-slate-900 px-8 py-16 text-white shadow-2xl shadow-slate-200">
              <div className="absolute inset-0 -z-10">
                <Image 
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=80" 
                  alt="Hero background" 
                  fill 
                  className="object-cover opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent" />
              </div>
              
              <div className="max-w-2xl">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <Badge variant="indigo">New Season Arrival</Badge>
                  <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-6xl">
                    Elevate Your <span className="text-indigo-400">Lifestyle</span> Essentials.
                  </h1>
                  <p className="mt-6 text-lg text-slate-300 leading-relaxed">
                    Discover our curated collection of premium goods, from cutting-edge electronics to timeless fashion. Quality guaranteed.
                  </p>
                  <div className="mt-10 flex flex-wrap gap-4">
                    <button className="rounded-full bg-white px-8 py-4 text-sm font-bold text-slate-900 transition-all hover:bg-indigo-50 hover:scale-105 active:scale-95">
                      Shop Collection
                    </button>
                    <button className="rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-8 py-4 text-sm font-bold text-white transition-all hover:bg-white/20">
                      View Deals
                    </button>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
              {[
                { icon: Truck, title: "Free Shipping", desc: "On all orders over ₹4,999" },
                { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected transactions" },
                { icon: Clock, title: "24/7 Support", desc: "Dedicated customer assistance" },
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-4 p-6 rounded-3xl bg-white border border-slate-100 shadow-sm">
                  <div className="flex-shrink-0 h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <f.icon size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{f.title}</h3>
                    <p className="text-sm text-slate-500">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Filters & Sorting */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
              <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 no-scrollbar">
                {(["All", "Men", "Women", "Electronics", "Home", "Beauty"] as Category[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={cn(
                      "whitespace-nowrap rounded-full px-6 py-2.5 text-sm font-bold transition-all active:scale-95",
                      category === c 
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" 
                        : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-200 hover:text-indigo-600"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-slate-500">Sort by:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50"
                >
                  <option value="Featured">Featured</option>
                  <option value="PriceLow">Price: Low to High</option>
                  <option value="PriceHigh">Price: High to Low</option>
                  <option value="Rating">Top Rated</option>
                </select>
              </div>
            </div>

            {/* Product Grid with Empty State Check */}
            {products.length === 0 ? (
              <div className="py-20 text-center">
                <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">No products found</h3>
                <p className="text-sm text-slate-500">We couldn't load the catalog. Please try refreshing.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                <AnimatePresence mode="popLayout">
                  {sorted.map((p) => (
                    <motion.article
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      key={p.id}
                      className="group relative flex flex-col rounded-[2rem] bg-white p-3 border border-slate-100 shadow-sm transition-all hover:shadow-xl hover:shadow-slate-200/50"
                    >
                      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-slate-50">
                        <Image
                          src={p.image_url}
                          alt={p.name}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-700 group-hover:scale-110"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                        />
                        <div className="absolute top-3 left-3 flex flex-col gap-2">
                          {p.badge && (
                            <Badge variant={p.badge === "Deal" ? "amber" : p.badge === "New" ? "emerald" : "indigo"}>
                              {p.badge}
                            </Badge>
                          )}
                        </div>
                        <button className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-slate-400 hover:text-rose-500 transition-colors shadow-sm">
                          <Heart size={18} />
                        </button>
                      </div>

                      <div className="flex flex-col flex-1 p-3">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-bold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">{p.name}</h3>
                        </div>
                        <p className="text-xs font-medium text-slate-400 mb-3">{p.category}</p>
                        
                        <div className="flex items-center gap-2 mb-4">
                          <Stars rating={Number(p.rating) || 0} />
                          <span className="text-xs font-bold text-slate-400">({p.review_count})</span>
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-4">
                          <span className="text-lg font-black text-slate-900">{formatPrice(p.price_cents)}</span>
                          <button
                            onClick={() => addToCart(p.id)}
                            className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center transition-all hover:bg-indigo-600 hover:scale-105 active:scale-95 shadow-md shadow-slate-200"
                          >
                            <Plus size={20} />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        ) : (
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-black text-slate-900">Your Orders</h1>
              <p className="text-slate-500 mt-1">Track and manage your recent purchases.</p>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white rounded-[2rem] p-12 text-center border border-slate-100 shadow-sm">
                <div className="h-20 w-20 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4">
                  <ShoppingBag size={32} className="text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">No orders yet</h3>
                <p className="text-sm text-slate-500 mt-1">When you buy something, it will appear here.</p>
                <button onClick={() => setView("shop")} className="mt-6 rounded-full bg-indigo-600 px-8 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition-all">Start Shopping</button>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex gap-6">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Order ID</p>
                          <p className="text-xs font-bold text-slate-900">#{order.id.slice(0, 8)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</p>
                          <p className="text-xs font-bold text-slate-900">{new Date(order.created_at!).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total</p>
                          <p className="text-xs font-bold text-indigo-600">{formatPrice(order.total_cents)}</p>
                        </div>
                      </div>
                      <Badge variant="indigo">{order.status.toUpperCase()}</Badge>
                    </div>
                    <div className="p-6 space-y-4">
                      {order.order_items.map((item) => (
                        <div key={item.id} className="flex items-center gap-4">
                          <div className="h-16 w-16 relative rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
                            {item.products?.image_url && <Image src={item.products.image_url} alt={item.products.name} fill unoptimized className="object-cover" />}
                          </div>
                          <div className="flex-1">
                            <h4 className="text-sm font-bold text-slate-900">{item.products?.name}</h4>
                            <p className="text-xs text-slate-500">Qty: {item.quantity} • {formatPrice(item.price_at_purchase_cents)} each</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Cart Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white shadow-2xl"
            >
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">Your Cart</h2>
                    <p className="text-sm font-medium text-slate-500">{cartCount} items selected</p>
                  </div>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-6 no-scrollbar">
                  {cartLines.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <div className="h-20 w-20 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                        <ShoppingBag size={32} className="text-slate-300" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">Your cart is empty</h3>
                      <p className="text-sm text-slate-500 mt-1">Looks like you haven't added anything yet.</p>
                      <button 
                        onClick={() => setCartOpen(false)}
                        className="mt-6 rounded-full bg-indigo-600 px-8 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition-all"
                      >
                        Start Shopping
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {cartLines.map((l) => (
                        <div key={l.productId} className="flex gap-4">
                          <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-2xl bg-slate-50 border border-slate-100">
                            <Image src={l.product.image_url} alt={l.product.name} fill unoptimized className="object-cover" />
                          </div>
                          <div className="flex flex-1 flex-col">
                            <div className="flex justify-between gap-2">
                              <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{l.product.name}</h4>
                              <span className="text-sm font-black text-slate-900">{formatPrice(l.product.price_cents * l.qty)}</span>
                            </div>
                            <p className="text-xs font-medium text-slate-400 mt-0.5">{l.product.category}</p>
                            
                            <div className="mt-auto flex items-center justify-between">
                              <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-1">
                                <button
                                  onClick={() => updateQty(l.productId, l.qty - 1)}
                                  className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-slate-50 text-slate-500"
                                >
                                  <Minus size={14} />
                                </button>
                                <span className="w-8 text-center text-xs font-bold text-slate-900">{l.qty}</span>
                                <button
                                  onClick={() => updateQty(l.productId, l.qty + 1)}
                                  className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-slate-50 text-slate-500"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                              <button
                                onClick={() => updateQty(l.productId, 0)}
                                className="text-xs font-bold text-rose-500 hover:text-rose-600"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {cartLines.length > 0 && (
                  <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-8">
                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between text-sm font-medium text-slate-500">
                        <span>Subtotal</span>
                        <span className="text-slate-900">{formatPrice(subtotalCents)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-medium text-slate-500">
                        <span>Shipping</span>
                        <span>{shippingCents === 0 ? "FREE" : formatPrice(shippingCents)}</span>
                      </div>
                      <div className="pt-3 border-t border-slate-200 flex justify-between items-end">
                        <span className="text-base font-bold text-slate-900">Total</span>
                        <span className="text-2xl font-black text-indigo-600">{formatPrice(totalCents)}</span>
                      </div>
                    </div>
                    <button 
                      onClick={handleCheckout}
                      className="w-full rounded-2xl bg-slate-900 py-4 text-sm font-bold text-white shadow-xl shadow-slate-200 transition-all hover:bg-slate-800 hover:-translate-y-0.5 active:translate-y-0"
                    >
                      Checkout Now
                    </button>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            className="fixed bottom-8 left-1/2 z-50 flex items-center gap-3 rounded-2xl bg-slate-900 px-6 py-4 text-sm font-bold text-white shadow-2xl"
          >
            <div className="h-5 w-5 rounded-full bg-emerald-500 flex items-center justify-center">
              <Plus size={12} />
            </div>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
