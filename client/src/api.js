const defaultApiBaseUrl = import.meta.env.DEV
  ? "http://localhost:3000"
  : "/api";
const API_BASE_URL = (import.meta.env.VITE_API_URL || defaultApiBaseUrl).replace(
  /\/+$/,
  "",
);

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const contentType = response.headers.get("content-type") || "";
  let payload = null;

  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error("The API returned invalid JSON.", { cause: error });
    }
  } else {
    const body = await response.text();
    if (response.ok) {
      throw new Error("The API returned an unexpected response.");
    }
    payload = body ? { message: body } : null;
  }

  if (!response.ok) {
    const message = Array.isArray(payload?.message)
      ? payload.message.join(", ")
      : payload?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return payload;
}

export function getJson(path, { signal } = {}) {
  return requestJson(path, { signal });
}

export function postJson(path, body, { token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return requestJson(path, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}
