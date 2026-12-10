
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getOrders } from "@/lib/api/orders";
import { ApiError } from "@/lib/api/client";
import type { Order, OrderStatus } from "@/types/order";

export const ORDERS_PAGE_SIZE = 20;

export interface OrderFilters {
  status?: OrderStatus;
  dateFrom?: string;
  dateTo?: string;
}

export function useOrders({ status, dateFrom, dateTo }: OrderFilters) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [moreError, setMoreError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  const latest = useRef(0);

  const fetchPage = useCallback(
    async (pageNumber: number, replace: boolean) => {
      const requestId = ++latest.current;

      if (replace) {
        setLoading(true);
        setError("");
        setNeedsLogin(false);
      } else {
        setLoadingMore(true);
      }

      setMoreError("");

      try {
        const response = await getOrders({
          page: pageNumber,
          limit: ORDERS_PAGE_SIZE,
          status,
          date_from: dateFrom,
          date_to: dateTo,
        });

        if (requestId !== latest.current) return;

        const incoming = response.items ?? [];

        setOrders((previous) => {
          if (replace) return incoming;

          const seen = new Set(previous.map((order) => order.id));

          return [
            ...previous,
            ...incoming.filter((order) => !seen.has(order.id)),
          ];
        });

        setPage(response.page ?? pageNumber);
        setPages(response.pages ?? 1);
        setTotal(response.total ?? incoming.length);
        setNeedsLogin(false);
        setError("");
      } catch (err) {
        if (requestId !== latest.current) return;

        if (err instanceof ApiError && err.status === 401) {
          setNeedsLogin(true);
          setOrders([]);
          setTotal(0);
          setError("Please log in to view your orders.");
        } else if (replace) {
          setNeedsLogin(false);
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your orders. Please try again."
          );
        } else {
          setMoreError(
            err instanceof Error
              ? err.message
              : "We couldn't load more orders."
          );
        }
      } finally {
        if (requestId === latest.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [status, dateFrom, dateTo]
  );

  // Load orders whenever the filters change.
  useEffect(() => {
    fetchPage(1, true);

    return () => {
      latest.current += 1;
    };
  }, [fetchPage]);

  const seeMore = useCallback(() => {
    if (loadingMore || loading || page >= pages || needsLogin) return;

    fetchPage(page + 1, false);
  }, [fetchPage, loadingMore, loading, page, pages, needsLogin]);

  const retry = useCallback(() => {
    fetchPage(1, true);
  }, [fetchPage]);

  return {
    orders,
    total,
    loading,
    loadingMore,
    error,
    moreError,
    needsLogin,
    hasMore: page < pages,
    seeMore,
    retry,
  };
}
