import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { TopUpForm } from "./TopUpForm";

async function BalanceContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <p className="font-medium">Sign in to view your balance</p>
        <p className="mt-1 text-sm">You must be signed in to see and top up your balance.</p>
      </div>
    );
  }

  const { data: rows, error } = await supabase
    .from("Users Info")
    .select()
    .eq("user_id", user.id)
    .limit(1);
  const userInfo = rows?.[0];

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-950/30 dark:text-red-200">
        <p className="font-medium">Error loading balance</p>
        <p className="mt-1 text-sm">{error.message}</p>
      </div>
    );
  }

  const record = userInfo as Record<string, unknown>;
  const displayBalance = Number(record?.current_balance) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Balance</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Your current account balance with the dance studio.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Available Balance
        </p>
        <p className="mt-2 text-4xl font-bold tabular-nums">
          ${displayBalance.toFixed(2)}
        </p>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Use your balance to pay for classes or purchases at the studio.
        </p>
        <TopUpForm />
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40">
        <p className="text-sm text-amber-900 dark:text-amber-200">
          <strong>Tip:</strong> If balance shows $0.00, ensure you have a row in
          &quot;Users Info&quot; with <code>user_id</code> matching your auth user and
          <code>current_balance</code> set.
        </p>
      </div>
    </div>
  );
}

export default function BalancePage() {
  return (
    <Suspense fallback={<div>Loading balance…</div>}>
      <BalanceContent />
    </Suspense>
  );
}
