"use client";

import React, { useState, useEffect } from "react";
import { X, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useFeedback } from "@/components/ui/ToastProvider";
import { EcoliLogo } from "@/components/EcoliLogo";

export function AuthModal() {
  const { authModalOpen, closeAuthModal, authenticate, googleConfigured } = useAuth();
  const { toast } = useFeedback();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleHint, setGoogleHint] = useState(false);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await authenticate({
      mode,
      email,
      password,
      name: mode === "signup" ? name : undefined,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Could not sign you in. Please check your email and password.");
    } else {
      toast.success(mode === "login" ? "Welcome back! Your progress is synced." : "Account created! Welcome to Ecoli.");
      setEmail("");
      setPassword("");
      setName("");
      setShowPassword(false);
    }
  };

  const handleGoogleClick = () => {
    if (!googleConfigured) {
      setGoogleHint(true);
      return;
    }
    window.location.href = "/api/auth/google";
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Ecoli"
      onClick={closeAuthModal}
      className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#111115] border border-white/12 p-6 shadow-2xl space-y-5 animate-fade-up"
      >
        <div className="flex items-center justify-between">
          <EcoliLogo size={26} />
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign in dialog"
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/[0.06] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h2 className="font-serif text-2xl text-white">
            {mode === "login" ? "Welcome back" : "Create your free account"}
          </h2>
          <p className="text-xs text-stone-400 mt-1 leading-relaxed">
            Keep your lessons, streak, and saved 3D models synced across your devices.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleClick}
          className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-stone-100 text-stone-900 font-semibold text-sm flex items-center justify-center gap-2.5 transition cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          Continue with Google
        </button>

        {googleHint && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 px-3.5 py-2.5 text-xs text-amber-200 leading-relaxed">
            Google Sign-In is temporarily unavailable on this server. You can sign in or create an
            account with email below right now.
          </div>
        )}

        <div className="flex items-center gap-3 text-[11px] text-stone-500">
          <div className="flex-1 h-px bg-white/[0.08]" />
          <span>or continue with email</span>
          <div className="flex-1 h-px bg-white/[0.08]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-stone-400">Your name</span>
              <div className="relative">
                <User className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ayesha"
                  className="w-full rounded-xl bg-black/40 border border-white/10 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-400/60 focus-ring-none"
                />
              </div>
            </label>
          )}

          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-stone-400">Email</span>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-black/40 border border-white/10 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-400/60 focus-ring-none"
              />
            </div>
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-stone-400">Password</span>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl bg-black/40 border border-white/10 pl-9 pr-10 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-400/60 focus-ring-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-white transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          {error && (
            <p
              role="alert"
              className="text-xs text-rose-300 bg-rose-500/10 border border-rose-400/25 rounded-xl px-3 py-2"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-stone-950 font-bold text-sm transition cursor-pointer"
          >
            {submitting
              ? "Please wait…"
              : mode === "login"
              ? "Sign in"
              : "Create account"}
          </button>
        </form>

        <p className="text-center text-xs text-stone-400">
          {mode === "login" ? "New to Ecoli?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError(null);
            }}
            className="text-amber-300 hover:text-amber-200 font-semibold cursor-pointer"
          >
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}
