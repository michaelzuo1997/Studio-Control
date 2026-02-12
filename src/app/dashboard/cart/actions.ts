"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function checkout(formData: FormData) {
  const classIdsJson = formData.get("classIds") as string | null;
  const totalStr = formData.get("total") as string | null;
  const total = totalStr ? parseFloat(totalStr) : 0;

  if (!classIdsJson || total <= 0 || !Number.isFinite(total)) {
    return { error: "Invalid cart data." };
  }

  let classIds: string[];
  try {
    classIds = JSON.parse(classIdsJson) as string[];
    if (!Array.isArray(classIds) || classIds.length === 0) {
      return { error: "Cart is empty." };
    }
  } catch {
    return { error: "Invalid cart data." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "You must be signed in to checkout." };
  }

  const { data: userRows, error: userError } = await supabase
    .from("Users Info")
    .select("current_balance")
    .eq("user_id", user.id)
    .limit(1);

  if (userError || !userRows?.length) {
    return {
      error:
        'No balance record found. Ensure you have a row in "Users Info" with user_id matching your auth user.',
    };
  }

  const row = userRows[0] as Record<string, unknown>;
  const currentBalance = Number(row?.current_balance) ?? 0;

  if (currentBalance < total) {
    return {
      error: `Insufficient balance. You have $${currentBalance.toFixed(2)} but total is $${total.toFixed(2)}. Top up your balance first.`,
    };
  }

  const { data: classes, error: classesError } = await supabase
    .from("CLASSES")
    .select("id, price, cost")
    .in("id", classIds);

  if (classesError) {
    return { error: `Failed to load classes: ${classesError.message}` };
  }

  const computedTotal = (classes ?? []).reduce(
    (sum, c) =>
      sum + Number(c.price ?? c.cost ?? 0),
    0
  );

  if (Math.abs(computedTotal - total) > 0.01) {
    return { error: "Cart total mismatch. Please refresh and try again." };
  }

  const newBalance = currentBalance - total;

  const { error: updateError } = await supabase
    .from("Users Info")
    .update({ current_balance: newBalance })
    .eq("user_id", user.id);

  if (updateError) {
    return { error: `Failed to update balance: ${updateError.message}` };
  }

  const enrollments = classIds.map((class_id) => ({
    user_id: user.id,
    class_id,
  }));

  const { error: insertError } = await supabase
    .from("enrollments")
    .insert(enrollments);

  if (insertError) {
    return {
      error: `Payment succeeded but failed to record enrollments: ${insertError.message}. Ensure the enrollments table exists (run migration).`,
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/balance");
  revalidatePath("/dashboard/classes");
  revalidatePath("/dashboard/cart");
  return { success: true };
}
