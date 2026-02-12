"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { topUpBalance } from "./actions";

type TopUpFormProps = {
  compact?: boolean;
};

export function TopUpForm({ compact }: TopUpFormProps) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = amount.trim();
    if (!value) {
      setStatus("error");
      setMessage("Enter an amount to add.");
      return;
    }
    const num = parseFloat(value);
    if (!Number.isFinite(num) || num <= 0) {
      setStatus("error");
      setMessage("Enter a valid amount greater than 0.");
      return;
    }

    setStatus("loading");
    setMessage("");
    const formData = new FormData();
    formData.set("amount", value);

    const result = await topUpBalance(formData);

    if (result.error) {
      setStatus("error");
      setMessage(result.error);
    } else {
      setStatus("success");
      setMessage("Balance topped up successfully!");
      setAmount("");
      router.refresh();
    }
  }

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
        <label
          htmlFor="amount"
          className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Top up:
        </label>
        <input
          id="amount"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={status === "loading"}
          className="mt-1 block w-full max-w-xs rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 shadow-sm focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-zinc-400 sm:max-w-[120px]"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {status === "loading" ? "Topping up…" : "Top up"}
        </button>
        {message && (
          <span
            className={`text-sm ${
              status === "error"
                ? "text-red-600 dark:text-red-400"
                : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {message}
          </span>
        )}
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <label
          htmlFor="amount"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Amount to add ($)
        </label>
        <input
          id="amount"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={status === "loading"}
          className="mt-1 block w-full max-w-xs rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 shadow-sm focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-zinc-400"
        />
      </div>
      {message && (
        <p
          className={`text-sm ${
            status === "error"
              ? "text-red-600 dark:text-red-400"
              : "text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "loading"}
        className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {status === "loading" ? "Topping up…" : "Top up balance"}
      </button>
    </form>
  );
}
