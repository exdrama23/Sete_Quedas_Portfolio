let refreshPromise: Promise<boolean> | null = null;

export async function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
  retry = true,
): Promise<Response> {
  const response = await fetch(input, {
    credentials: "include",
    ...init,
  });

  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url;

  const isAuthAttempt =
    url.includes("/api/auth/login") || url.includes("/api/auth/refresh");

  if (response.status === 401 && retry && !isAuthAttempt) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return apiFetch(input, init, false);
    }
  }

  return response;
}

export async function readApiError(
  response: Response,
  fallback = "Não foi possível concluir a operação.",
): Promise<string> {
  try {
    const data = (await response.json()) as {
      error?: { message?: string };
    };
    return data.error?.message ?? fallback;
  } catch {
    return fallback;
  }
}
