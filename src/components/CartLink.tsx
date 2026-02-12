"use client";

import { useCart } from "@/context/CartContext";
import Link from "next/link";

export function CartLink() {
  const { items } = useCart();
  const count = items.length;

  return (
    <Link
      href="/dashboard/cart"
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
    >
      Cart
      {count > 0 && (
        <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-xs text-white dark:bg-zinc-100 dark:text-zinc-900">
          {count}
        </span>
      )}
    </Link>
  );
}
