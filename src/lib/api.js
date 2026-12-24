const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "https://nairobihub-backend-git-main-nelsons-projects-9fe36c38.vercel.app/api/v1").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || payload.error || "Request failed. Please try again.");
  }
  return payload;
}

export { API_BASE_URL };
