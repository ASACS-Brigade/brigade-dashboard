"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";
import { apiRequest, setStoredAuth } from "@/lib/api";
import type { AuthResponse } from "@/lib/types";
import { useToast } from "@/components/dashboard/toast";
import {
  Field,
  inputClass,
  primaryButtonClass,
} from "@/components/dashboard/ui";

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
    <main className="grid min-h-screen bg-slate-100 p-4 lg:grid-cols-[1fr_560px]">
      <section className="hidden overflow-hidden rounded-2xl bg-[#0f3157] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-white text-[#0f3157]">
            <ShieldCheck size={28} />
          </div>
          <h1 className="mt-8 max-w-xl text-5xl font-black leading-tight">
            Boys & Girls Brigade Admin Command Centre
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-white/75">
            Manage articles, events, gallery albums, registrations and contact
            messages from one focused workspace.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {["Articles", "Events", "Gallery"].map((item) => (
            <div
              key={item}
              className="rounded-lg border border-white/15 bg-white/10 p-4"
            >
              <p className="text-sm font-bold text-white">{item}</p>
              <p className="mt-1 text-xs text-white/60">Backend connected</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex items-center justify-center">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/80 sm:p-8"
        >
          <div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-[#dfaa2b]/15 text-[#b18422]">
              <LogIn size={24} />
            </span>
            <h2 className="mt-5 text-3xl font-black text-slate-950">
              Admin Sign In
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Use the seeded or bootstrapped admin account from the backend.
            </p>
          </div>

          <div className="mt-7 grid gap-4">
            <Field label="Email address">
              <input
                className={inputClass}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@example.com"
                required
              />
            </Field>

            <Field label="Password">
              <span className="relative">
                <input
                  className={`${inputClass} w-full pr-12`}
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
                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </Field>
          </div>

          {error ? (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className={`${primaryButtonClass} mt-6 w-full`}
          >
            <LogIn size={17} />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </section>
    </main>
  );
}
