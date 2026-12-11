import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getJson } from "../api.js";
import { useReadingList } from "../context/ReadingListContext.jsx";

const coverColors = {
  fiction: "#a9503d",
  fantasy: "#486d58",
  "science-fiction": "#4b647b",
  history: "#9b7948",
};

export default function BookDetail() {
  const { id } = useParams();
  const { books, addBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    getJson(`/books/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((item) => setBook(item))
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError.message || "This book could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <main className="page-content detail-page">
        <div className="message-panel" role="status">
          <span className="loading-mark" aria-hidden="true" />
          <p>Finding that book…</p>
        </div>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="page-content detail-page">
        <div className="message-panel error-panel" role="alert">
          <span className="eyebrow">BOOK UNAVAILABLE</span>
          <h1>We couldn’t find that title.</h1>
          {error && <p>{error}</p>}
          <Link className="text-link" to="/">
            Back to the collection <span aria-hidden="true">→</span>
          </Link>
        </div>
      </main>
    );
  }

  const coverColor = coverColors[book.genre?.slug] || "#56665b";
  const isSaved = books.some((savedBook) => savedBook.id === book.id);

  return (
    <main className="page-content detail-page">
      <Link className="back-link" to="/">
        <span aria-hidden="true">←</span> Back to the collection
      </Link>
      <article className="book-detail">
        <div className="detail-cover-wrap">
          <div className="detail-cover book-cover" style={{ "--cover-color": coverColor }}>
            <span className="cover-kicker">THE READING ROOM</span>
            <span className="cover-rule" />
            <span className="cover-title">{book.title}</span>
            <span className="cover-author">{book.author}</span>
            <span className="cover-edition">A STORY TO KEEP</span>
          </div>
          <span className="cover-caption">A title from our collection</span>
        </div>

        <div className="detail-copy">
          <span className="eyebrow">{book.genre?.name || "THE COLLECTION"}</span>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <p className="detail-intro">
            Every book is an invitation. Find this title on our shelves and
            make room for a new story.
          </p>
          <button
            className="primary-button detail-save-button"
            type="button"
            onClick={() => addBook(book)}
            disabled={isSaved}
          >
            {isSaved ? "Saved to your reading list" : "Add to reading list"}
          </button>

          <dl className="book-facts">
            <div>
              <dt>Genre</dt>
              <dd>{book.genre?.name || "Not specified"}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{book.publishedYear || "Not specified"}</dd>
            </div>
            <div>
              <dt>Copies in collection</dt>
              <dd>{book.totalCopies}</dd>
            </div>
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
          </dl>
        </div>
      </article>
    </main>
  );
}
