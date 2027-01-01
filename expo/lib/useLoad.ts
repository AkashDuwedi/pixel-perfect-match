import { useCallback, useEffect, useRef, useState } from "react";

/** Runs a request when `key` changes; `reload` runs it again and keeps the shown data until the answer arrives. */
export function useLoad<T>(load: () => Promise<T>, key: string | null) {
  const loadRef = useRef(load);
  loadRef.current = load;
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(key !== null);
  const [refreshing, setRefreshing] = useState(false);
  const [nonce, setNonce] = useState(0);
  const shownKey = useRef<string | null>(null);

  useEffect(() => {
    if (key === null) {
      setData(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    if (shownKey.current !== key) {
      setData(null);
      setLoading(true);
    }
    setFailed(false);
    loadRef
      .current()
      .then((result) => {
        if (cancelled) return;
        shownKey.current = key;
        setData(result);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
        setRefreshing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [key, nonce]);

  const reload = useCallback(() => {
    setRefreshing(true);
    setNonce((n) => n + 1);
  }, []);

  return { data, failed, loading, refreshing, reload };
}

interface Page<T> {
  items: T[];
  nextOffset: number | null;
}

/** A list read a page at a time; it starts over when `key` changes. */
export function usePaged<T>(fetchPage: (offset: number) => Promise<Page<T>>, key: string) {
  const fetchRef = useRef(fetchPage);
  fetchRef.current = fetchPage;
  const [items, setItems] = useState<T[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);
  const run = useRef(0);

  useEffect(() => {
    const id = ++run.current;
    setLoading(true);
    setFailed(false);
    fetchRef
      .current(0)
      .then((page) => {
        if (run.current !== id) return;
        setItems(page.items);
        setNext(page.nextOffset);
      })
      .catch(() => {
        if (run.current === id) setFailed(true);
      })
      .finally(() => {
        if (run.current === id) setLoading(false);
      });
  }, [key, nonce]);

  const loadMore = useCallback(() => {
    if (next === null || loadingMore || loading) return;
    const id = run.current;
    setLoadingMore(true);
    fetchRef
      .current(next)
      .then((page) => {
        if (run.current !== id) return;
        setItems((current) => [...current, ...page.items]);
        setNext(page.nextOffset);
      })
      .catch(() => {})
      .finally(() => setLoadingMore(false));
  }, [next, loadingMore, loading]);

  const retry = useCallback(() => setNonce((n) => n + 1), []);

  return { items, loading, loadingMore, failed, loadMore, retry };
}
