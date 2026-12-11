import { useState } from "react";
import { Link } from "react-router-dom";
import { postJson } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useReadingList } from "../context/ReadingListContext.jsx";

export default function BorrowRequestPage() {
  const { books } = useReadingList();
  const { token } = useAuth();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (books.length === 0) {
      setError("Add at least one book to your reading list first.");
      return;
    }

    setSubmitting(true);
    try {
      const request = await postJson(
        "/borrow-requests",
        { bookIds: books.map((book) => book.id) },
        { token },
      );
      const dueDate = request.dueDate
        ? new Date(request.dueDate).toLocaleDateString()
        : "to be confirmed";
      setMessage(`Your borrow request was submitted. The due date is ${dueDate}.`);
    } catch (requestError) {
      setError(requestError.message || "The request could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-content request-page">
      <Link className="back-link" to="/reading-list">
        <span aria-hidden="true">←</span> Back to your reading list
      </Link>
      <section className="request-card">
        <span className="eyebrow">BORROW REQUEST</span>
        <h1>Bring these stories home.</h1>
        <p>
          We’ll keep your request ready for a librarian to review. Your request
          contains {books.length} {books.length === 1 ? "book" : "books"}.
        </p>
        {books.length > 0 && (
          <ul className="request-book-list">
            {books.map((book) => (
              <li key={book.id}>
                <span>{book.title}</span>
                <span>{book.author}</span>
              </li>
            ))}
          </ul>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <form onSubmit={handleSubmit}>
          <button
            className="primary-button"
            type="submit"
            disabled={!books.length || submitting}
          >
            {submitting ? "Submitting…" : "Submit borrow request"}
          </button>
        </form>
      </section>
    </main>
  );
}
