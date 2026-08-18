"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setLoading(false);
      setError(error.message);
      return;
    }

    const blockedRes = await fetch("/api/auth/check-blocked");
    const { blocked } = await blockedRes.json();
    setLoading(false);

    if (blocked) {
      await supabase.auth.signOut();
      setError("Your account has been suspended. Contact support for help.");
      return;
    }

    const redirectTo = searchParams.get("redirect") || "/";
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <main className="flex-1 flex items-center justify-center p-8">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold text-ink">Log in</h1>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border border-line rounded px-3 py-2"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full border border-line rounded px-3 py-2"
        />
        {error && <p className="text-sale text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue text-white rounded px-3 py-2 font-semibold disabled:opacity-50"
        >
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
    </main>
  );
}
