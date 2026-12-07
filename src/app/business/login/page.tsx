"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import { loginBusiness } from "@/lib/api/auth";

export default function BusinessLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please agree to the Terms and Conditions and Privacy Policy.");
      return;
    }

    try {
      setLoading(true);

      await loginBusiness({
        email: email.trim().toLowerCase(),
        password,
      });

      router.push("/business/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      <section className="w-full max-w-md">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            Business account
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
            Welcome back
          </h1>

          <p className="mt-2 text-sm leading-6 text-muted">
            Sign in to manage your business, products and orders.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* EMAIL */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-ink"
            >
              Business email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              autoComplete="email"
              required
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
                href="/business/forgot-password"
                className="text-xs font-medium text-accent transition hover:text-accent-dark"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="h-12 w-full rounded-md border border-line bg-white px-4 pr-12 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-1 focus:ring-accent"
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink"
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

          {/* TERMS */}
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-5 text-muted">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) => setAcceptedTerms(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#F28C28]"
            />

            <span>
              I agree to the{" "}
              <Link
                href="/terms"
                className="font-medium text-ink underline underline-offset-2 hover:text-accent"
              >
                Terms and Conditions
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-medium text-ink underline underline-offset-2 hover:text-accent"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading || !acceptedTerms}
            className="flex h-12 w-full items-center justify-center rounded-md bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in to your account"}
          </button>
        </form>

        {/* REGISTER */}
        <div className="mt-8 border-t border-line pt-6 text-center">
          <p className="text-sm text-muted">
            Don&apos;t have a Business account?{" "}
            <Link
              href="/business/register"
              className="font-semibold text-accent transition hover:text-accent-dark"
            >
              Register your business
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          Looking for a customer account?{" "}
          <Link
            href="/login"
            className="font-medium text-ink underline underline-offset-2 hover:text-accent"
          >
            Customer login
          </Link>
        </p>
      </section>
    </main>
  );
}