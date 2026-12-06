"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { WorkerCancelled, type WorkerReply, type WorkerRequest } from "@/lib/worker-rpc";

type Pending<TOut> = { resolve: (v: TOut) => void; reject: (e: Error) => void };

/**
 * Runs heavy work off the main thread. `create` builds the worker, e.g.
 * `() => new Worker(new URL("./convert.worker.ts", import.meta.url), { type: "module" })`,
 * and the worker file calls serveWorker() from src/lib/worker-rpc.ts.
 * The worker starts on the first run, cancel() terminates it, and unmount cleans it up.
 */
export function useWorker<TIn, TOut>(create: () => Worker) {
  const createRef = useRef(create);
  const workerRef = useRef<Worker | null>(null);
  const pending = useRef(new Map<number, Pending<TOut>>());
  const nextId = useRef(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    createRef.current = create;
  });

  const settle = useCallback(() => {
    if (pending.current.size === 0) {
      setBusy(false);
      setProgress(null);
    }
  }, []);

  const terminate = useCallback((reason: Error) => {
    workerRef.current?.terminate();
    workerRef.current = null;
    for (const p of pending.current.values()) p.reject(reason);
    pending.current.clear();
  }, []);

  const ensure = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    const worker = createRef.current();
    worker.onmessage = (e: MessageEvent<WorkerReply<TOut>>) => {
      const msg = e.data;
      const p = pending.current.get(msg.id);
      if (!p) return;
      if ("progress" in msg) {
        setProgress(msg.progress);
        return;
      }
      pending.current.delete(msg.id);
      if ("error" in msg) p.reject(new Error(msg.error));
      else p.resolve(msg.result);
      settle();
    };
    worker.onerror = (e) => {
      e.preventDefault();
      terminate(new Error(e.message || "Worker error"));
      settle();
    };
    workerRef.current = worker;
    return worker;
  }, [settle, terminate]);

  const run = useCallback(
    (input: TIn, transfer: Transferable[] = []) =>
      new Promise<TOut>((resolve, reject) => {
        const id = ++nextId.current;
        pending.current.set(id, { resolve, reject });
        setBusy(true);
        setProgress(null);
        const message: WorkerRequest<TIn> = { id, input };
        ensure().postMessage(message, transfer);
      }),
    [ensure],
  );

  const cancel = useCallback(() => {
    terminate(new WorkerCancelled());
    settle();
  }, [terminate, settle]);

  useEffect(() => () => terminate(new WorkerCancelled()), [terminate]);

  return { run, cancel, busy, progress };
}
