/**
 * Custom fetch wrapper to automatically attach JWT token and handle 401s
 */
export async function fetchApi(url: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem("token");
  
  const headers = new Headers(options.headers);
  
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  
  // Set default content type for JSON if not FormData
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Clear token on unauthorized
    localStorage.removeItem("token");
    // Dispatch a custom event so the app can react without hard reloads if possible,
    // but a hard reload is the safest fallback.
    window.dispatchEvent(new Event('auth-unauthorized'));
  }

  return response;
}

/**
 * Helper to parse JSON and throw structured errors
 */
export async function parseResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorData;
    try {
      errorData = await res.json();
    } catch {
      errorData = { message: res.statusText };
    }
    throw new Error(errorData.message || `Request failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}
