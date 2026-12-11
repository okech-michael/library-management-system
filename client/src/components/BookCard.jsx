import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext.jsx";

const coverColors = {
  fiction: "#a9503d",
  fantasy: "#486d58",
  "science-fiction": "#4b647b",
  history: "#9b7948",
};

export default function BookCard({ book }) {
  const coverColor = coverColors[book.genre?.slug] || "#56665b";
  const { books, addBook } = useReadingList();
  const isSaved = books.some((savedBook) => savedBook.id === book.id);

  return (
    <article className="book-card">
      <Link
        className="book-card-link"
        to={`/books/${encodeURIComponent(book.id)}`}
        aria-label={`View ${book.title} by ${book.author}`}
      >
        <div className="book-cover" style={{ "--cover-color": coverColor }}>
          <span className="cover-kicker">THE READING ROOM</span>
          <span className="cover-rule" />
          <span className="cover-title">{book.title}</span>
          <span className="cover-author">{book.author}</span>
          <span className="cover-edition">A STORY TO KEEP</span>
        </div>
        <div className="book-card-info">
          <span className="book-genre">{book.genre?.name || "Uncategorized"}</span>
          <h3>{book.title}</h3>
          <p>{book.author}</p>
          {book.publishedYear && (
            <span className="book-year">{book.publishedYear}</span>
          )}
        </div>
      </Link>
      <button
        className="book-card-action"
        type="button"
        onClick={() => addBook(book)}
        disabled={isSaved}
      >
        {isSaved ? "On your list" : "+ Add to list"}
      </button>
    </article>
  );
}
