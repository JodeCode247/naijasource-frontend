
"use client";

import { FormEvent, useState } from "react";
import type { ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArrowRight,
  IconCheck,
  IconEye,
  IconEyeOff,
} from "@tabler/icons-react";

import { registerUser } from "@/lib/api/auth";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    gender: "",
    password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.first_name.trim() ||
      !form.last_name.trim() ||
      !form.email.trim() ||
      !form.phone_number.trim() ||
      !form.gender ||
      !form.password ||
      !form.confirm_password
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (form.password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirm_password) {
      setError("Your passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please agree to the Terms and Conditions to continue.");
      return;
    }

    try {
      setLoading(true);

      await registerUser({
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim().toLowerCase(),
        phone_number: form.phone_number.trim(),
        gender: form.gender,
        password: form.password,
      });

      setSuccess("Your account has been created. Redirecting to sign in...");

      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "h-12 w-full rounded-md border border-line bg-white px-4 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-1 focus:ring-accent";

  const labelClass =
    "mb-2 block text-sm font-medium text-ink";

  return (
    <main className="min-h-[calc(100vh-80px)] bg-paper px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto w-full max-w-xl">

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-ink">
            Create an account
          </h1>

          <p className="mt-2 text-sm leading-6 text-muted">
            Enter your details below to create your account.
          </p>
        </div>

        {/* FEEDBACK */}
        {error && (
          <div
            role="alert"
            className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-800"
          >
            <IconCheck size={19} className="mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* REGISTRATION FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* FIRST AND LAST NAME */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="first_name" className={labelClass}>
                First name
              </label>

              <input
                id="first_name"
                name="first_name"
                type="text"
                value={form.first_name}
                onChange={handleChange}
                placeholder="First name"
                autoComplete="given-name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="last_name" className={labelClass}>
                Last name
              </label>

              <input
                id="last_name"
                name="last_name"
                type="text"
                value={form.last_name}
                onChange={handleChange}
                placeholder="Last name"
                autoComplete="family-name"
                className={inputClass}
                required
              />
            </div>
          </div>

          {/* EMAIL */}
          <div>
            <label htmlFor="email" className={labelClass}>
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              className={inputClass}
              required
            />
          </div>

          {/* PHONE */}
          <div>
            <label htmlFor="phone_number" className={labelClass}>
              Phone number
            </label>

            <input
              id="phone_number"
              name="phone_number"
              type="tel"
              value={form.phone_number}
              onChange={handleChange}
              placeholder="08012345678"
              autoComplete="tel"
              className={inputClass}
              required
            />
          </div>

          {/* GENDER */}
          <div>
            <label htmlFor="gender" className={labelClass}>
              Gender
            </label>

            <select
              id="gender"
              name="gender"
              value={form.gender}
              onChange={handleChange}
              className={`${inputClass} ${
                !form.gender ? "text-muted" : ""
              }`}
              required
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          {/* PASSWORD */}
          <div>
            <label htmlFor="password" className={labelClass}>
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                minLength={8}
                className={`${inputClass} pr-12`}
                required
              />

              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted transition hover:text-ink"
              >
                {showPassword ? (
                  <IconEyeOff size={19} />
                ) : (
                  <IconEye size={19} />
                )}
              </button>
            </div>

            <p className="mt-2 text-xs text-muted">
              Use at least 8 characters.
            </p>
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label htmlFor="confirm_password" className={labelClass}>
              Confirm password
            </label>

            <div className="relative">
              <input
                id="confirm_password"
                name="confirm_password"
                type={showConfirmPassword ? "text" : "password"}
                value={form.confirm_password}
                onChange={handleChange}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                className={`${inputClass} pr-12`}
                required
              />

              <button
                type="button"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                onClick={() =>
                  setShowConfirmPassword((current) => !current)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted transition hover:text-ink"
              >
                {showConfirmPassword ? (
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
              onChange={(event) => {
                setAcceptedTerms(event.target.checked);
                setError("");
              }}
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

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading || !acceptedTerms}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <IconArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* LOGIN LINK */}
        <div className="mt-8 border-t border-line pt-6">
          <p className="text-center text-sm text-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-accent-dark hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* BUSINESS REGISTRATION */}
        <p className="mt-5 text-center text-sm text-muted">
          Selling products?{" "}
          <Link
            href="/business/register"
            className="font-semibold text-accent-dark hover:underline"
          >
            Register your business
          </Link>
        </p>
      </div>
    </main>
  );
}
