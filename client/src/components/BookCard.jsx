import { Link } from "react-router-dom";

const coverColors = {
  fiction: "#a9503d",
  fantasy: "#486d58",
  "science-fiction": "#4b647b",
  history: "#9b7948",
};

export default function BookCard({ book }) {
  const coverColor = coverColors[book.genre?.slug] || "#56665b";

  return (
    <Link
      className="book-card"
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
  );
}
