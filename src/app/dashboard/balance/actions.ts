"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function topUpBalance(formData: FormData) {
  const amountStr = formData.get("amount") as string | null;
  const amount = amountStr ? parseFloat(amountStr) : 0;

  if (!amount || amount <= 0 || !Number.isFinite(amount)) {
    return { error: "Choose Top-up Amount:" };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Please Sign In to top up your balance." };
  }

  // Use RPC to bypass RLS - the function updates only the row for auth.uid()
  const { data: result, error: rpcError } = await supabase.rpc("topup_balance", {
    p_amount: amount,
  });

  if (rpcError) {
    return {
      error: `Failed to update balance: ${rpcError.message}. Run the migration in supabase/migrations/20250212000001_topup_balance_rpc.sql in Supabase SQL Editor.`,
    };
  }

  const row = Array.isArray(result) ? result[0] : result;
  const ok = row?.ok === true;

  if (!ok) {
    return {
      error:
        'No balance record found. Ensure you have a row in "Users Info" with user_id matching your auth user (Supabase → Authentication → Users → copy your UID).',
    };
  }

  revalidatePath("/dashboard/balance");
  revalidatePath("/dashboard");
  return { success: true };
}
