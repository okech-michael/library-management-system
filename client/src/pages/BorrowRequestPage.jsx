import { useState } from "react";
import { Link } from "react-router-dom";
import { appendLocalRequest } from "../localRequests.js";
import { useReadingList } from "../context/ReadingListContext.jsx";

export default function BorrowRequestPage() {
  const { books } = useReadingList();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (books.length === 0) {
      setError("Add at least one book to your reading list first.");
      return;
    }

    try {
      appendLocalRequest("library_borrow_requests", {
        submittedAt: new Date().toISOString(),
        books: books.map(({ id, title, author, isbn }) => ({
          id,
          title,
          author,
          isbn,
        })),
      });
      setMessage(
        "Your request is saved on this device. A librarian still needs to confirm availability.",
      );
    } catch (requestError) {
      setError(requestError.message || "The request could not be saved.");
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
          <button className="primary-button" type="submit" disabled={!books.length}>
            Submit borrow request
          </button>
        </form>
        <p className="local-only-note">
          Requests are currently stored on this device; server-side borrowing is not connected yet.
        </p>
      </section>
    </main>
  );
}
