"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import type { CartItem, User } from "@/lib/types";

// ── Cart ─────────────────────────────────────────────────────────────────────
type CartAction =
  | { type: "ADD"; item: CartItem }
  | { type: "REMOVE"; productId: number }
  | { type: "SET_QTY"; productId: number; qty: number }
  | { type: "CLEAR" }
  | { type: "HYDRATE"; items: CartItem[] };

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "HYDRATE":
      return action.items;
    case "ADD": {
      const idx = state.findIndex((i) => i.productId === action.item.productId);
      if (idx >= 0) {
        return state.map((i, j) =>
          j === idx
            ? { ...i, quantity: Math.min(i.quantity + action.item.quantity, i.stock) }
            : i
        );
      }
      return [...state, action.item];
    }
    case "REMOVE":
      return state.filter((i) => i.productId !== action.productId);
    case "SET_QTY":
      return state.map((i) =>
        i.productId === action.productId
          ? { ...i, quantity: Math.max(1, Math.min(action.qty, i.stock)) }
          : i
      );
    case "CLEAR":
      return [];
    default:
      return state;
  }
}

type WishlistAction =
  | { type: "HYDRATE"; ids: number[] }
  | { type: "TOGGLE"; id: number };

function wishlistReducer(state: number[], action: WishlistAction): number[] {
  if (action.type === "HYDRATE") return action.ids;
  return state.includes(action.id)
    ? state.filter((id) => id !== action.id)
    : [...state, action.id];
}

// ── Toast ─────────────────────────────────────────────────────────────────────
export interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

// ── Context types ─────────────────────────────────────────────────────────────
interface AppContextType {
  // Cart
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: number) => void;
  setQty: (productId: number, qty: number) => void;
  clearCart: () => void;
  // User
  user: User | null;
  setUser: (u: User | null) => void;
  loadUser: () => Promise<void>;
  // Toast
  toasts: Toast[];
  showToast: (message: string, type?: Toast["type"]) => void;
  // UI
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  // Wishlist
  wishlist: number[];
  toggleWishlist: (id: number) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [cart, dispatchCart] = useReducer(cartReducer, []);
  const [user, setUserState] = React.useState<User | null>(null);
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [cartOpen, setCartOpen] = React.useState(false);
  const [wishlist, dispatchWishlist] = useReducer(wishlistReducer, []);
  const hydrated = useRef(false);

  // Hydrate cart from localStorage
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    try {
      const raw = localStorage.getItem("2tech_cart");
      if (raw) {
        const items = JSON.parse(raw) as CartItem[];
        if (Array.isArray(items)) dispatchCart({ type: "HYDRATE", items });
      }
      const wl = localStorage.getItem("2tech_wishlist");
      if (wl) {
        const ids = JSON.parse(wl) as number[];
        if (Array.isArray(ids)) dispatchWishlist({ type: "HYDRATE", ids });
      }
    } catch {}
  }, []);

  // Persist cart
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem("2tech_cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  // Persist wishlist
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem("2tech_wishlist", JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  const loadUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUserState(data.user || null);
      } else {
        setUserState(null);
      }
    } catch {
      setUserState(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then(async (res) => res.ok ? (await res.json()).user || null : null)
      .then((loadedUser) => {
        if (active) setUserState(loadedUser);
      })
      .catch(() => {
        if (active) setUserState(null);
      });
    return () => { active = false; };
  }, []);

  const showToast = useCallback((message: string, type: Toast["type"] = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const addToCart = useCallback(
    (item: CartItem) => {
      dispatchCart({ type: "ADD", item });
      showToast(`تمت إضافة "${item.name.slice(0, 40)}..." إلى السلة`, "success");
      setCartOpen(true);
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    (id: number) => {
      const inList = wishlist.includes(id);
      dispatchWishlist({ type: "TOGGLE", id });
      showToast(inList ? "تم إزالة المنتج من المفضلة" : "تمت إضافة المنتج إلى المفضلة", "info");
    },
    [showToast, wishlist]
  );

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.quantity, 0), [cart]);

  const value = useMemo<AppContextType>(
    () => ({
      cart,
      cartCount,
      cartTotal,
      addToCart,
      removeFromCart: (id) => dispatchCart({ type: "REMOVE", productId: id }),
      setQty: (id, qty) => dispatchCart({ type: "SET_QTY", productId: id, qty }),
      clearCart: () => dispatchCart({ type: "CLEAR" }),
      user,
      setUser: setUserState,
      loadUser,
      toasts,
      showToast,
      mobileMenuOpen,
      setMobileMenuOpen,
      cartOpen,
      setCartOpen,
      wishlist,
      toggleWishlist,
    }),
    [
      cart,
      cartCount,
      cartTotal,
      addToCart,
      user,
      loadUser,
      toasts,
      showToast,
      mobileMenuOpen,
      cartOpen,
      wishlist,
      toggleWishlist,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
