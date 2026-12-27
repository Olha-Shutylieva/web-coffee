function abortReason(reason: unknown): Error {
  if (reason instanceof Error) {
    return reason;
  }
  return new DOMException("Aborted", "AbortError");
}

export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortReason(signal.reason));
      return;
    }
    const timerId = setTimeout(() => {
      signal?.removeEventListener("abort", handleAbort);
      resolve();
    }, ms);
    function handleAbort(): void {
      clearTimeout(timerId);
      reject(abortReason(signal?.reason));
    }
    signal?.addEventListener("abort", handleAbort, { once: true });
  });
}
