"use client";

import { createBrowserClient } from "@/lib/supabase/client";
import { useState } from "react";

export function GitHubSignIn() {
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setError(null);
    const supabase = createBrowserClient();
    const { data, error: err } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (err) {
      setError(err.message);
      return;
    }
    if (data?.url) window.location.href = data.url;
  }

  return (
    <div className="flex flex-col items-end gap-2">
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
      <button
      type="button"
      onClick={handleSignIn}
      className="rounded-lg border border-zinc-300 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:border-zinc-600 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
    >
      Sign in with GitHub
    </button>
    </div>
  );
}
