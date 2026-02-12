"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type CartClass = {
  id: string;
  name: string;
  class_type?: string;
  start_time: string;
  end_time: string;
  instructor?: string;
  room?: string;
  price: number;
};

type CartContextValue = {
  items: CartClass[];
  addItem: (item: CartClass) => void;
  removeItem: (classId: string) => void;
  clear: () => void;
  total: number;
};

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = "dance-studio-cart";

function loadCart(): CartClass[] {
  if (typeof window === "undefined") return [];
  try {
    const s = localStorage.getItem(CART_KEY);
    if (!s) return [];
    const parsed = JSON.parse(s) as CartClass[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(items: CartClass[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartClass[]>(loadCart);

  const addItem = useCallback((item: CartClass) => {
    setItems((prev) => {
      const next = [...prev];
      if (next.some((i) => i.id === item.id)) return prev;
      next.push(item);
      saveCart(next);
      return next;
    });
  }, []);

  const removeItem = useCallback((classId: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== classId);
      saveCart(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    saveCart([]);
  }, []);

  const total = useMemo(
    () => items.reduce((sum, i) => sum + (i.price ?? 0), 0),
    [items]
  );

  const value = useMemo(
    () => ({ items, addItem, removeItem, clear, total }),
    [items, addItem, removeItem, clear, total]
  );

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
