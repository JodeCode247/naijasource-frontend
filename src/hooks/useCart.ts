"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  getCart,
  decreaseCartItem,
  increaseCartItem,
  removeFromCart,
  clearCart, // make sure this is exported from your cart API file
} from "@/lib/api/cart";

import type { Cart, CartItem } from "@/types/cart";

/**
 * All cart state and actions live here, so the page only has to show things.
 */
export function useCart() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ---------- load ---------- */

  useEffect(() => {
    let cancelled = false;

    async function loadCart() {
      setLoading(true);
      setLoadFailed(false);
      try {
        const data = await getCart();
        if (!cancelled) setCart(data);
      } catch (err) {
        console.error("Failed to load cart:", err);
        if (!cancelled) setLoadFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCart();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const dismissError = useCallback(() => setError(null), []);

  /* ---------- derived ---------- */

  const items: CartItem[] = cart?.items ?? [];

  const subtotal = useMemo(
    () => (cart?.items ?? []).reduce((total, item) => total + Number(item.subtotal || 0), 0),
    [cart],
  );

  /* ---------- actions ---------- */

  async function changeQuantity(item: CartItem, action: "increase" | "decrease") {
    setError(null);
    setUpdatingId(item.id);
    try {
      const updated =
        action === "increase"
          ? await increaseCartItem(item.id)
          : await decreaseCartItem(item.id);
      setCart(updated);
    } catch (err) {
      console.error(`Failed to ${action} quantity:`, err);
      setError("We couldn't update the quantity. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function removeItem(item: CartItem) {
    setError(null);
    const previousCart = cart;

    // optimistic: the item disappears right away
    setCart((prev) => {
      if (!prev) return null;
      const remaining = prev.items.filter((i) => i.id !== item.id);
      const total = remaining.reduce((sum, i) => sum + Number(i.subtotal || 0), 0);
      return { ...prev, items: remaining, total };
    });

    try {
      await removeFromCart(item.id);
    } catch (err) {
      console.error("Failed to remove item:", err);
      setCart(previousCart); // put it back
      setError(`We couldn't remove ${item.name}. Please try again.`);
    }
  }

  async function clearAll() {
    setError(null);
    const previousCart = cart;

    setCart((prev) => (prev ? { ...prev, items: [], total: 0 } : null));
    setClearing(true);

    try {
      await clearCart();
    } catch (err) {
      console.error("Failed to clear cart:", err);
      setCart(previousCart);
      setError("We couldn't clear your cart. Please try again.");
    } finally {
      setClearing(false);
    }
  }

  return {
    items,
    subtotal,
    loading,
    loadFailed,
    retry,
    updatingId,
    clearing,
    error,
    dismissError,
    increase: (item: CartItem) => changeQuantity(item, "increase"),
    decrease: (item: CartItem) => changeQuantity(item, "decrease"),
    removeItem,
    clearAll,
  };
}