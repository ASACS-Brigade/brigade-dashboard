"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { apiRequest, setStoredAuth } from "@/lib/api";
import type { AuthResponse } from "@/lib/types";
import { useToast } from "@/components/dashboard/toast";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { showToast } = useToast();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await apiRequest<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      setStoredAuth(response.tokens);
      showToast("Login successful. Welcome back.", "success");
      router.replace("/");
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Login failed. Please check your admin details.";
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid overflow-hidden bg-[#2f6f9f] p-4 text-white sm:p-6 lg:grid-cols-[minmax(0,0.96fr)_minmax(80px,0.6fr)] lg:gap-7 lg:p-8">

      <section className="relative hidden overflow-hidden  lg:block lg:max-w-[72%]">
        <img
          src="/login/login-visual.jpeg"
          alt="Brigade visual"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* <div className="absolute bottom-[44%] left-[12%] h-20 w-[60%] rounded-full border-y border-white/25 bg-white/12 backdrop-blur-[1px]" /> */}
        <div className="absolute inset-x-5 bottom-5 rounded-3xl border border-white/20 bg-[#102f55]/45 p-5 text-white backdrop-blur-md sm:inset-x-8 sm:bottom-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#dfaa2b]">
            Secure Access
          </p>
          <p className="mt-2 max-w-md text-xl font-black leading-tight sm:text-2xl">
            Welcome to the Brigade command space.
          </p>
        </div>
      </section>

      <section className="login-animate flex min-h-[calc(100vh-2rem)] items-center justify-center rounded-[30px] border border-white/15 bg-white/10 px-5 py-8 shadow-2xl shadow-[#0b263f]/30 sm:min-h-[520px] sm:px-8 lg:min-h-[calc(100vh-4rem)] lg:px-8">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm"
        >
          <div className="text-center">
            <div className="mx-auto grid max-w-md grid-cols-[72px_1fr_72px] items-center gap-3">
              <span className="flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-white p-2 shadow-lg shadow-black/10">
                <img
                  src="/login/bb-logo.png"
                  alt="Boys' Brigade logo"
                  className="h-full w-full object-contain"
                />
              </span>
              <div className="min-w-0">
                <h1 className="text-2xl font-black leading-tight text-white sm:text-3xl">
                  Brigade Dashboard
                </h1>
              </div>
              <span className="flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-white p-2 shadow-lg shadow-black/10">
                <img
                  src="/login/gb-logo.png"
                  alt="Girls' Brigade logo"
                  className="h-full w-full object-contain"
                />
              </span>
            </div>
            <p className="mx-auto mt-4 max-w-sm text-sm font-semibold leading-6 text-white/75">
              Sign in to manage website content, media, messages and Brigade operations.
            </p>
          </div>

          <div className="mt-8 grid gap-4">
            <label className="grid gap-2 text-xs font-bold uppercase tracking-[0.12em] text-white/80">
              Email
              <span className="relative">
                <Mail
                  size={18}
                  className="text-black pointer-events-none absolute left-5 top-1/2 -translate-y-1/2"
                />
                <input
                  className="min-h-12 w-full rounded-full border border-white/25 bg-white/10 px-5 pl-12 text-sm font-semibold text-white outline-none placeholder:text-white/45 focus:border-[#dfaa2b] focus:bg-white/15"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@example.com"
                  required
                />
              </span>
            </label>

            <label className="grid gap-2 text-xs font-bold uppercase tracking-[0.12em] text-white/80">
              Password
              <span className="relative">
                <LockKeyhole
                  size={18}
                  className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-black"
                />
                <input
                  className="min-h-12 w-full rounded-full border border-white/25 bg-white/10 px-5 pl-12 pr-12 text-sm font-semibold text-white outline-none placeholder:text-white/45 focus:border-[#dfaa2b] focus:bg-white/15"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter admin password"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} className="text-black" /> : <Eye size={18} className="text-black" />}
                </button>
              </span>
            </label>
          </div>

          {error ? (
            <p className="mt-4 rounded-2xl border border-red-200/40 bg-red-500/15 px-4 py-3 text-sm font-semibold text-red-50">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#dfaa2b] px-5 text-sm font-black text-[#103a60] shadow-lg shadow-black/15 hover:bg-[#f0bd43] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight size={17} />
          </button>
        </form>
      </section>
    </main>
  );
}
