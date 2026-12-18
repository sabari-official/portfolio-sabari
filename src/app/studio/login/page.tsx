"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import "@/app/studio/studio-theme.css";

export default function StudioLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    router.prefetch("/studio");
    try {
      const saved = localStorage.getItem("sabari_studio_theme");
      if (saved === "light" || saved === "dark") setTheme(saved);
    } catch {
      // ignore
    }
  }, [router]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("sabari_studio_theme", next);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        setLoading(false);
        return;
      }
      router.replace("/studio");
    } catch {
      setError("Network error during authentication");
      setLoading(false);
    }
  };

  return (
    <main
      id="main-content"
      data-studio-theme={theme}
      className="studio-os relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10"
    >
      {/* Top Studio Bar */}
      <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#D1232B] studio-live-beacon" aria-hidden="true" />
          <span className="font-cyber text-xs font-bold uppercase tracking-[0.2em]">
            Portfolio OS
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="studio-os-panel inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 font-mono-tech text-[11px] font-medium transition-transform hover:scale-[1.02]"
          >
            <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </button>
          <a
            href="https://sabarivasan-portfolio.vercel.app"
            target="_blank"
            rel="noreferrer noopener"
            className="studio-os-panel inline-flex min-h-[38px] items-center rounded-full border px-3.5 font-mono-tech text-[11px] hover:border-[#D1232B]"
          >
            Live Site -&gt;
          </a>
        </div>
      </div>

      {/* Futuristic Auth Window */}
      <div className="studio-os-panel studio-panel-enter relative z-10 w-full max-w-[440px] overflow-hidden rounded-2xl border p-7 sm:p-9">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#D1232B] to-transparent"
        />

        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FF6B70]">
              Private Control Plane
            </p>
            <h1 className="font-cyber mt-1 text-2xl font-extrabold tracking-wide">
              Content Studio
            </h1>
          </div>
          <span className="rounded-lg border border-[#D1232B]/45 bg-[#D1232B]/12 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[#FF8A8E]">
            LOCKED
          </span>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed opacity-75 sm:text-sm">
          Compulsory administrator authentication required for draft editing and live deployment.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#D1232B] bg-[#D1232B]/15 px-4 py-3 text-xs font-medium text-[#D1232B]"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="studio-email" className="block font-mono-tech text-[11px] uppercase tracking-wider opacity-80">
              Admin Email
            </label>
            <input
              id="studio-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#2D303B] bg-[#0B0B0D]/80 px-4 py-2 text-sm transition-colors focus:border-[#D1232B] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="studio-password" className="block font-mono-tech text-[11px] uppercase tracking-wider opacity-80">
              Password
            </label>
            <input
              id="studio-password"
              type="password"
              required
              autoComplete="off"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#2D303B] bg-[#0B0B0D]/80 px-4 py-2 text-sm transition-colors focus:border-[#D1232B] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-5 py-3 font-display text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_rgba(209,35,43,0.35)] transition-all hover:translate-y-[-1px] hover:from-[#E52B34] hover:to-[#B81D24] disabled:opacity-60"
          >
            <span>{loading ? "Entering Studio..." : "Sign In to Studio"}</span>
            {!loading && <span aria-hidden="true" className="font-mono-tech">-&gt;</span>}
          </button>
        </form>
      </div>
    </main>
  );
}
