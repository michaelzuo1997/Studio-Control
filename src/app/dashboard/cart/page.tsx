"use client";

import { useCart } from "@/context/CartContext";
import Link from "next/link";
import { useState } from "react";
import { checkout } from "./actions";

export default function CartPage() {
  const { items, removeItem, total } = useCart();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Your Cart</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Review your selections and proceed to checkout.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-zinc-600 dark:text-zinc-400">
            Your cart is empty.
          </p>
          <Link
            href="/dashboard/classes"
            className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Browse classes
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <ul className="space-y-4">
            {items.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div>
                  <h3 className="font-semibold">{c.name}</h3>
                  <p className="text-sm text-zinc-500">
                    {c.start_time
                      ? new Date(c.start_time).toLocaleDateString(undefined, {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })
                      : ""}{" "}
                    • ${c.price.toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(c.id)}
                  className="rounded-lg px-3 py-1 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-lg font-semibold">Total: ${total.toFixed(2)}</p>
            <CheckoutButton />
          </div>
        </div>
      )}
    </div>
  );
}

function CheckoutButton() {
  const { items, total, clear } = useCart();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  if (items.length === 0) return null;

  const handleCheckout = async () => {
    setStatus("loading");
    setMessage("");
    const formData = new FormData();
    formData.set("classIds", JSON.stringify(items.map((i) => i.id)));
    formData.set("total", String(total));
    const result = await checkout(formData);
    if (result.error) {
      setStatus("error");
      setMessage(result.error);
    } else {
      setStatus("success");
      clear();
      setMessage("Checkout successful! Your classes have been added.");
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={handleCheckout}
        disabled={status === "loading"}
        className="rounded-lg bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {status === "loading" ? "Processing…" : "Checkout"}
      </button>
      {message && (
        <p
          className={`text-sm ${
            status === "error" ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
