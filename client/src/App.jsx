import { Link, Route, Routes } from "react-router-dom";
import BookDetail from "./pages/BookDetail.jsx";
import HomePage from "./pages/HomePage.jsx";

function NotFound() {
  return (
    <section className="message-panel page-content">
      <span className="eyebrow">404 · LOST IN THE STACKS</span>
      <h1>This page isn’t on our shelves.</h1>
      <Link className="text-link" to="/">
        Return to the collection <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Library home">
          <span className="brand-mark" aria-hidden="true">L</span>
          <span className="brand-name">The Reading Room</span>
        </Link>
        <div className="header-note">
          <span className="status-dot" aria-hidden="true" />
          Your neighborhood library
        </div>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <footer className="site-footer">
        <span>Good books make good company.</span>
        <span>THE READING ROOM · EST. 2025</span>
      </footer>
    </div>
  );
}
