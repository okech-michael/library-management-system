import { useEffect, useState } from "react";
import BookCard from "./BookCard.jsx";
import { getJson } from "../api.js";

export default function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: "1", limit: "100" });
    if (genreId) params.set("genreId", genreId);
    if (search) params.set("search", search);

    setLoading(true);
    setError("");

    getJson(`/books?${params.toString()}`, { signal: controller.signal })
      .then((items) => {
        if (!Array.isArray(items)) {
          throw new Error("The book response was not a list.");
        }
        setBooks(items);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setBooks([]);
          setError(requestError.message || "Books could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [genreId, search, attempt]);

  return (
    <section className="book-results" aria-live="polite">
      {loading ? (
        <div className="message-panel" role="status">
          <span className="loading-mark" aria-hidden="true" />
          <p>Dusting off the shelves…</p>
        </div>
      ) : error ? (
        <div className="message-panel error-panel" role="alert">
          <span className="eyebrow">A TEMPORARY PAUSE</span>
          <h3>We couldn’t reach the collection.</h3>
          <p>{error}</p>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => setAttempt((current) => current + 1)}
          >
            Try again
          </button>
        </div>
      ) : books.length === 0 ? (
        <div className="message-panel">
          <span className="eyebrow">NOT ON THIS SHELF</span>
          <h3>No books found.</h3>
          <p>Try a different search or choose another genre.</p>
        </div>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </section>
  );
}
