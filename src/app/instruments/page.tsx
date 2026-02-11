import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { AuthStatus } from "./AuthStatus";

async function InstrumentsData() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("Users Info").select();

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-950/30 dark:text-red-200">
        <p className="font-medium">Error loading Users Info</p>
        <p className="mt-1 text-sm">{error.message}</p>
        <p className="mt-2 text-xs opacity-80">Code: {error.code}</p>
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <p className="font-medium">No rows returned from Users Info.</p>
        <p className="mt-2 text-sm">
          If the table has data in Supabase, Row Level Security (RLS) is likely blocking reads. In Supabase: Table Editor → &quot;Users Info&quot; → click the lock icon (RLS) → add a policy that allows <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/50">SELECT</code> for <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/50">anon</code> (or <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/50">authenticated</code>).
        </p>
      </div>
    );
  }

  return <pre className="overflow-auto">{JSON.stringify(data, null, 2)}</pre>;
}

export default function Instruments() {
  return (
    <div className="flex min-h-screen flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Instruments</h1>
        <AuthStatus />
      </div>
      <Suspense fallback={<div>Loading instruments...</div>}>
        <InstrumentsData />
      </Suspense>
    </div>
  );
}
