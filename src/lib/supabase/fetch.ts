const retryDelaysMs = [250, 800];

function requestMethod(input: RequestInfo | URL, init?: RequestInit): string {
  if (init?.method) return init.method.toUpperCase();
  if (typeof Request !== "undefined" && input instanceof Request) return input.method.toUpperCase();
  return "GET";
}

function errorCode(error: unknown): string {
  if (!error || typeof error !== "object") return "";
  if ("code" in error && typeof error.code === "string") return error.code;
  if ("cause" in error) return errorCode(error.cause);
  return "";
}

function isConnectFailure(error: unknown): boolean {
  const code = errorCode(error);
  return code === "UND_ERR_CONNECT_TIMEOUT" || code === "ECONNREFUSED" || code === "ENOTFOUND" || code === "EAI_AGAIN";
}

function isTransientNetworkError(error: unknown): boolean {
  if (isConnectFailure(error)) return true;
  const code = errorCode(error);
  if (code === "UND_ERR_SOCKET" || code === "ECONNRESET" || code === "ETIMEDOUT" || code === "UND_ERR_HEADERS_TIMEOUT") {
    return true;
  }
  return error instanceof TypeError && /fetch failed|network/i.test(error.message);
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retries a dropped database connection before the page gives up.
 * Reads can retry after a reset. Writes retry only when the connection never opened,
 * so a request that may already have been saved is not sent twice.
 */
export async function supabaseFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const method = requestMethod(input, init);
  const idempotent = method === "GET" || method === "HEAD";
  let lastError: unknown;

  for (let attempt = 0; attempt <= retryDelaysMs.length; attempt += 1) {
    try {
      return await fetch(input, init);
    } catch (error) {
      lastError = error;
      const canRetry = idempotent ? isTransientNetworkError(error) : isConnectFailure(error);
      if (!canRetry || attempt === retryDelaysMs.length) throw error;
      await wait(retryDelaysMs[attempt] ?? 800);
    }
  }

  throw lastError;
}
