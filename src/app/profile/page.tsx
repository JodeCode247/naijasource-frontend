
"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  IconUser,
  IconMail,
  IconPhone,
  IconCalendar,
  IconMapPin,
  IconEdit,
  IconPackage,
  IconTruckDelivery,
  IconShieldCheck,
  IconChevronRight,
  IconRefresh,
  IconShoppingBag,
} from "@tabler/icons-react";

import { getUserProfile } from "@/lib/api/auth";
import type { User } from "@/types/user";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2";

function formatDate(value?: string | null) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function SectionHeading({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-base font-semibold tracking-tight text-[#20201E]">
        {title}
      </h2>
      {action}
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 py-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F4F1] text-[#66645F]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[#85827C]">{label}</p>
        <div className="mt-1 break-words text-sm font-medium text-[#292824]">
          {value || <span className="font-normal text-[#A09D96]">Not provided</span>}
        </div>
      </div>
    </div>
  );
}

function AccountLink({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-4 rounded-xl border border-[#ECEAE5] bg-white p-4 transition hover:border-[#D9D5CC] hover:bg-[#FAF9F7] ${focusRing}`}
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5F4F1] text-[#45433E] transition group-hover:bg-[#FCE9DD] group-hover:text-[#C94F00]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#292824]">{title}</p>
        <p className="mt-1 text-xs leading-5 text-[#85827C]">
          {description}
        </p>
      </div>

      <IconChevronRight
        size={19}
        className="shrink-0 text-[#A6A39C] transition group-hover:translate-x-0.5 group-hover:text-[#292824]"
      />
    </Link>
  );
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setLoading(true);
      setFailed(false);

      try {
        const data = await getUserProfile();

        if (!cancelled) {
          setUser(data);
        }
      } catch (error) {
        console.error("Failed to load profile:", error);

        if (!cancelled) {
          setFailed(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F6F3] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-6xl animate-pulse space-y-8">
          <div className="h-10 w-64 rounded-lg bg-[#E9E7E1]" />
          <div className="h-36 rounded-2xl bg-[#E9E7E1]" />
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-72 rounded-2xl bg-[#E9E7E1]" />
            <div className="h-72 rounded-2xl bg-[#E9E7E1]" />
          </div>
          <div className="h-56 rounded-2xl bg-[#E9E7E1]" />
        </div>
      </main>
    );
  }

  if (failed || !user) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F7F6F3] px-4">
        <div className="max-w-sm text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#77736C]">
            <IconUser size={25} />
          </div>

          <h1 className="mt-5 text-xl font-semibold text-[#24231F]">
            Unable to load your account
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#77736C]">
            Something went wrong while retrieving your information.
            Please try again.
          </p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setAttempt((current) => current + 1)}
              className={`inline-flex items-center gap-2 rounded-lg bg-[#171715] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#33312C] ${focusRing}`}
            >
              <IconRefresh size={16} />
              Try again
            </button>

            <Link
              href="/login"
              className={`rounded-lg border border-[#E5E2DC] bg-white px-5 py-3 text-sm font-semibold text-[#33312C] transition hover:bg-[#F5F4F1] ${focusRing}`}
            >
              Log in
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const fullName =
    `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || "Customer";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const dob = formatDate(user.date_of_birth);

  const address = user.address;

  return (
    <main className="min-h-screen bg-[#F7F6F3] px-4 py-8 pb-24 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-6xl">

        {/* Page heading */}
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A09D96]">
            My account
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#22211E] sm:text-4xl">
            Welcome back, {user.first_name || "there"}
          </h1>

          <p className="mt-2 text-sm text-[#77736C]">
            Manage your personal information and shopping activity.
          </p>
        </div>

        {/* Customer identity */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[#EAE8E2] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex min-w-0 items-center gap-4">
            {user.image ? (
              <img
                src={user.image}
                alt={fullName}
                className="h-16 w-16 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F0EDE7] text-xl font-semibold text-[#555149]">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-[#24231F]">
                {fullName}
              </h2>

              <p className="mt-1 truncate text-sm text-[#85827C]">
                {user.email}
              </p>

              <p className="mt-2 text-xs text-[#A09D96]">
                Customer account
              </p>
            </div>
          </div>

          <Link
            href="/profile/edit"
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#171715] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#34322D] ${focusRing}`}
          >
            <IconEdit size={16} />
            Edit profile
          </Link>
        </section>

        {/* Main account information */}
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">

          {/* Personal information */}
          <section className="rounded-2xl border border-[#EAE8E2] bg-white p-5 sm:p-7">
            <SectionHeading
              title="Personal information"
              action={
                <Link
                  href="/profile/edit"
                  className={`text-sm font-semibold text-[#C94F00] hover:text-[#A84200] ${focusRing}`}
                >
                  Edit
                </Link>
              }
            />

            <p className="mt-1 text-sm text-[#85827C]">
              Your contact and personal details.
            </p>

            <div className="mt-4 divide-y divide-[#F0EEE9]">
              <InfoItem
                icon={<IconUser size={18} />}
                label="Full name"
                value={fullName}
              />

              <InfoItem
                icon={<IconMail size={18} />}
                label="Email address"
                value={user.email}
              />

              <InfoItem
                icon={<IconPhone size={18} />}
                label="Phone number"
                value={user.phone_number}
              />

              <InfoItem
                icon={<IconCalendar size={18} />}
                label="Date of birth"
                value={dob}
              />
            </div>
          </section>

          {/* Delivery address */}
          <section className="rounded-2xl border border-[#EAE8E2] bg-white p-5 sm:p-7">
            <SectionHeading
              title="Delivery address"
              action={
                <Link
                  href="/profile/edit"
                  className={`text-sm font-semibold text-[#C94F00] hover:text-[#A84200] ${focusRing}`}
                >
                  Edit
                </Link>
              }
            />

            <p className="mt-1 text-sm text-[#85827C]">
              Your saved shipping information.
            </p>

            {address ? (
              <div className="mt-6 rounded-xl border border-[#ECEAE5] bg-[#FAF9F7] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#292824]">
                  <IconMapPin size={18} className="text-[#C94F00]" />
                  Shipping address
                </div>

                <p className="mt-4 text-sm font-medium leading-6 text-[#292824]">
                  {address.address_line}
                </p>

                <p className="mt-1 text-sm leading-6 text-[#77736C]">
                  {address.location}
                  {address.location && address.country ? ", " : ""}
                  {address.country}
                </p>

                <Link
                  href="/profile/edit"
                  className={`mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#C94F00] hover:text-[#A84200] ${focusRing}`}
                >
                  Update address
                  <IconChevronRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-[#DCD9D1] bg-[#FAF9F7] px-5 py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#77736C]">
                  <IconMapPin size={22} />
                </div>

                <h3 className="mt-4 text-sm font-semibold text-[#292824]">
                  No delivery address saved
                </h3>

                <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-[#85827C]">
                  Add your delivery address to make your next checkout faster.
                </p>

                <Link
                  href="/profile/edit"
                  className={`mt-5 inline-flex items-center justify-center rounded-lg bg-[#171715] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#34322D] ${focusRing}`}
                >
                  Add address
                </Link>
              </div>
            )}
          </section>
        </div>

        {/* Shopping and account links */}
        <section className="mt-8">
          <SectionHeading title="Your shopping account" />

          <p className="mt-1 text-sm text-[#85827C]">
            Quick access to your orders and account services.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <AccountLink
              href="/orders"
              icon={<IconPackage size={21} />}
              title="My orders"
              description="View your purchases and order history."
            />

            <AccountLink
              href="/tracking"
              icon={<IconTruckDelivery size={21} />}
              title="Track shipment"
              description="Check the progress of your deliveries."
            />

            <AccountLink
              href="/products"
              icon={<IconShoppingBag size={21} />}
              title="Continue shopping"
              description="Explore products available on our store."
            />

            <AccountLink
              href="/settings"
              icon={<IconShieldCheck size={21} />}
              title="Account settings"
              description="Manage your password and account security."
            />
          </div>
        </section>

        {/* Footer note */}
        <div className="mt-8 border-t border-[#E7E4DD] pt-5">
          <p className="text-xs leading-5 text-[#96928A]">
            Need help with an order or your account? Contact our support team
            for assistance.
          </p>
        </div>
      </div>
    </main>
  );
}
