"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getOrders } from "@/lib/api/orders";
import { ApiError } from "@/lib/api/client";
import type { Order, OrderStatus } from "@/types/order";

export const ORDERS_PAGE_SIZE = 20;

export interface OrderFilters {
  status?: OrderStatus;
  dateFrom?: string; // YYYY-MM-DD
  dateTo?: string; // YYYY-MM-DD
}

/**
 * Loads the customer's orders 20 at a time. Changing a filter starts again
 * from the first page; seeMore() adds the next 20 below the ones already shown.
 */
export function useOrders({ status, dateFrom, dateTo }: OrderFilters) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true); // first page of a new search
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [moreError, setMoreError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  // id of the newest request: an older answer that arrives late is ignored
  const latest = useRef(0);

  const fetchPage = useCallback(
    async (pageNumber: number, replace: boolean) => {
      const requestId = ++latest.current;

      if (replace) {
        setLoading(true);
        setError("");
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
          // new orders can shift the pages, so never show the same order twice
          const seen = new Set(previous.map((order) => order.id));
          return [...previous, ...incoming.filter((order) => !seen.has(order.id))];
        });
        setPage(response.page ?? pageNumber);
        setPages(response.pages ?? 1);
        setTotal(response.total ?? incoming.length);
        setNeedsLogin(false);
      } catch (err) {
        if (requestId !== latest.current) return;

        if (err instanceof ApiError && err.status === 401) {
          setNeedsLogin(true);
          setError("Please log in to view your orders.");
        } else if (replace) {
          setNeedsLogin(false);
          setError(err instanceof Error ? err.message : "Unable to load your orders. Please try again.");
        } else {
          // the orders already on screen stay; only the button shows a message
          setMoreError(err instanceof Error ? err.message : "We couldn't load more orders.");
        }
      } finally {
        if (requestId === latest.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [status, dateFrom, dateTo],
  );

  // a new filter means a new search from page 1
  useEffect(() => {
    fetchPage(1, true);
  }, [fetchPage]);

  const seeMore = useCallback(() => {
    if (loadingMore || loading || page >= pages) return;
    fetchPage(page + 1, false);
  }, [fetchPage, loadingMore, loading, page, pages]);

  const retry = useCallback(() => fetchPage(1, true), [fetchPage]);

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