
"use client";

import { useState } from "react";
import Link from "next/link";
import { IconEye, IconEyeOff, IconArrowRight } from "@tabler/icons-react";

import { loginUser } from "@/lib/api/auth";
import { LoginUserPayload } from "@/types/user";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<LoginUserPayload>({
    email: "",
    password: "",
  });

  function updateField(field: keyof LoginUserPayload, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!acceptedTerms) {
      setError("Please agree to the Terms and Conditions to continue.");
      return;
    }

    try {
      setLoading(true);
      await loginUser(form);
      window.location.href = "/";
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message || "Unable to sign in. Please try again."
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-md">

        {/* FORM HEADER */}
        <div className="mb-8">
          <h2 className="text-3xl font-semibold tracking-tight text-ink">
            Sign in
          </h2>
        </div>

        {/* LOGIN FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* EMAIL */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-ink"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="h-12 w-full rounded-md border border-line bg-white px-4 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </div>

          {/* PASSWORD */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-ink"
              >
                Password
              </label>

              <Link
                href="/forgot-password"
                className="text-sm font-medium text-accent-dark hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                className="h-12 w-full rounded-md border border-line bg-white px-4 pr-12 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-1 focus:ring-accent"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted transition hover:text-ink"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <IconEyeOff size={19} />
                ) : (
                  <IconEye size={19} />
                )}
              </button>
            </div>
          </div>

          {/* TERMS AND CONDITIONS */}
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-muted">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-[#F28C28]"
            />

            <span>
              I agree to the{" "}
              <Link
                href="/terms"
                target="_blank"
                className="font-medium text-accent-dark underline underline-offset-2 hover:text-accent"
              >
                Terms and Conditions
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                target="_blank"
                className="font-medium text-accent-dark underline underline-offset-2 hover:text-accent"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {/* ERROR */}
          {error && (
            <div
              role="alert"
              className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading || !acceptedTerms}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <IconArrowRight size={18} />}
          </button>
        </form>

        {/* REGISTER */}
        <div className="mt-8 border-t border-line pt-6">
          <p className="text-center text-sm text-muted">
           Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-accent-dark hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
