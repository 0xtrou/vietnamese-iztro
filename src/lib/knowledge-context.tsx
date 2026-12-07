"use client";

/**
 * Client knowledge provider — fetch /api/knowledge 1 lần per session, cache vào Context.
 * Source of truth = Supabase (qua /api/knowledge route). Cache chỉ để perf.
 *
 * Pattern: load lazy khi component đầu tiên cần (gọi useKnowledge()) — không block layout.
 * Module-scope promise dedupe để Strict Mode không double-fetch.
 */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  buildKnowledgeIndex,
  type KnowledgeDump,
  type KnowledgeIndex,
} from "@/lib/interpretation/knowledge-types";
import { withBase } from "@/lib/base-path";

type Status = "idle" | "loading" | "ready" | "error";

interface KnowledgeContextValue {
  status: Status;
  dump: KnowledgeDump | null;
  index: KnowledgeIndex | null;
  error: string | null;
  reload: () => void;
}

const KnowledgeContext = createContext<KnowledgeContextValue | null>(null);

let inFlight: Promise<KnowledgeDump> | null = null;
let cachedDump: KnowledgeDump | null = null;

async function fetchKnowledge(): Promise<KnowledgeDump> {
  if (cachedDump) return cachedDump;
  if (inFlight) return inFlight;

  inFlight = (async () => {
    const res = await fetch(withBase("/api/knowledge"), { credentials: "same-origin" });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`fetch /api/knowledge ${res.status}: ${body}`);
    }
    const data = (await res.json()) as KnowledgeDump;
    cachedDump = data;
    return data;
  })();

  try {
    return await inFlight;
  } finally {
    inFlight = null;
  }
}

export function KnowledgeProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(cachedDump ? "ready" : "idle");
  const [dump, setDump] = useState<KnowledgeDump | null>(cachedDump);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (cachedDump && reloadKey === 0) {
      setDump(cachedDump);
      setStatus("ready");
      return;
    }
    let cancelled = false;
    setStatus("loading");
    fetchKnowledge()
      .then((d) => {
        if (cancelled) return;
        setDump(d);
        setStatus("ready");
        setError(null);
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setError(e.message);
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const index = useMemo(() => (dump ? buildKnowledgeIndex(dump) : null), [dump]);

  const value: KnowledgeContextValue = useMemo(
    () => ({
      status,
      dump,
      index,
      error,
      reload: () => {
        cachedDump = null;
        setReloadKey((k) => k + 1);
      },
    }),
    [status, dump, index, error],
  );

  return <KnowledgeContext.Provider value={value}>{children}</KnowledgeContext.Provider>;
}

export function useKnowledge(): KnowledgeContextValue {
  const ctx = useContext(KnowledgeContext);
  if (!ctx) {
    throw new Error("useKnowledge() must be used inside <KnowledgeProvider>");
  }
  return ctx;
}
