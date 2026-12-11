export function appendLocalRequest(storageKey, request) {
  const saved = window.localStorage.getItem(storageKey);
  const requests = saved ? JSON.parse(saved) : [];
  if (!Array.isArray(requests)) {
    throw new Error("Saved requests are not in the expected format.");
  }
  window.localStorage.setItem(
    storageKey,
    JSON.stringify([...requests, request]),
  );
}
