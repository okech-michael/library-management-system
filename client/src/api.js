const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export async function getJson(path, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal });
  let payload = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = Array.isArray(payload?.message)
      ? payload.message.join(", ")
      : payload?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return payload;
}
