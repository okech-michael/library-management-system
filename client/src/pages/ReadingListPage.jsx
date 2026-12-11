import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext.jsx";

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();

  return (
    <main className="page-content reading-list-page">
      <div className="page-heading-row">
        <div>
          <span className="eyebrow">YOUR PERSONAL SHELF</span>
          <h1>Reading list</h1>
          <p>Keep the stories you want to come back to in one place.</p>
        </div>
        {books.length > 0 && (
          <button className="quiet-button" type="button" onClick={clearList}>
            Clear list
          </button>
        )}
      </div>

      {books.length === 0 ? (
        <section className="message-panel">
          <span className="eyebrow">A FRESH PAGE</span>
          <h2>Your reading list is empty.</h2>
          <p>Browse the collection and save a title that catches your eye.</p>
          <Link className="primary-button link-button" to="/">
            Explore the collection
          </Link>
        </section>
      ) : (
        <>
          <div className="saved-books">
            {books.map((book) => (
              <article className="saved-book" key={book.id}>
                <div className="saved-book-mark" aria-hidden="true">
                  {book.title.slice(0, 1)}
                </div>
                <div className="saved-book-info">
                  <Link to={`/books/${encodeURIComponent(book.id)}`}>
                    {book.title}
                  </Link>
                  <span>{book.author}</span>
                </div>
                <button
                  className="quiet-button"
                  type="button"
                  onClick={() => removeBook(book.id)}
                  aria-label={`Remove ${book.title} from reading list`}
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
          <div className="reading-list-actions">
            <p>{books.length} {books.length === 1 ? "book" : "books"} saved</p>
            <Link className="primary-button link-button" to="/borrow">
              Request these books
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
