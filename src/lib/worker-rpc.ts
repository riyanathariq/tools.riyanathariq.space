/** Messages between useWorker (page) and serveWorker (inside the worker). One request at a time per id. */
export type WorkerRequest<TIn> = { id: number; input: TIn };
export type WorkerReply<TOut> =
  | { id: number; progress: number }
  | { id: number; result: TOut }
  | { id: number; error: string };

/**
 * Call at the top of a worker file. `handle` gets each input plus a progress callback (0–1);
 * `transfer` lists buffers in the result to move instead of copy.
 */
export function serveWorker<TIn, TOut>(
  handle: (input: TIn, progress: (fraction: number) => void) => TOut | Promise<TOut>,
  transfer?: (result: TOut) => Transferable[],
): void {
  const scope = globalThis as unknown as {
    onmessage: ((e: MessageEvent<WorkerRequest<TIn>>) => void) | null;
    postMessage: (message: WorkerReply<TOut>, transfer?: Transferable[]) => void;
  };
  scope.onmessage = async (e) => {
    const { id, input } = e.data;
    try {
      const result = await handle(input, (progress) => scope.postMessage({ id, progress }));
      scope.postMessage({ id, result }, transfer?.(result) ?? []);
    } catch (err) {
      scope.postMessage({ id, error: err instanceof Error ? err.message : String(err) });
    }
  };
}

/** Thrown by useWorker().run when the job was cancelled. */
export class WorkerCancelled extends Error {
  constructor() {
    super("cancelled");
    this.name = "WorkerCancelled";
  }
}
