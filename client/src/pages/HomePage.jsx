import { useCallback, useEffect, useState } from "react";
import BookGrid from "../components/BookGrid.jsx";
import SearchBar from "../components/SearchBar.jsx";
import { getJson } from "../api.js";

export default function HomePage() {
  const [genreId, setGenreId] = useState("");
  const [search, setSearch] = useState("");
  const [genres, setGenres] = useState([]);
  const [genresLoading, setGenresLoading] = useState(true);
  const [genresError, setGenresError] = useState("");
  const handleSearch = useCallback((value) => setSearch(value), []);

  useEffect(() => {
    const controller = new AbortController();

    getJson("/genres", { signal: controller.signal })
      .then((items) => {
        if (!Array.isArray(items)) {
          throw new Error("The genre response was not a list.");
        }
        setGenres(items);
        setGenresError("");
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setGenresError(error.message || "Genres could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setGenresLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <main>
      <section className="hero page-content">
        <div className="hero-copy">
          <span className="eyebrow">A LITTLE SPACE FOR BIG IDEAS</span>
          <h1>
            Find a book.
            <br />
            <em>Find your next world.</em>
          </h1>
          <p>Browse the shelves, follow a curiosity, and see where a story takes you.</p>
        </div>
        <div className="hero-stamp" aria-hidden="true">
          <span>OPEN</span>
          <strong>BOOKS</strong>
          <span>OPEN MINDS</span>
        </div>
      </section>

      <section className="catalog-section page-content" aria-labelledby="catalog-heading">
        <div className="catalog-heading">
          <div>
            <span className="eyebrow">THE COLLECTION</span>
            <h2 id="catalog-heading">On the shelves</h2>
          </div>
          <p className="catalog-caption">A good place to begin.</p>
        </div>

        <div className="catalog-controls">
          <SearchBar onSearch={handleSearch} />
          <label className="genre-filter">
            <span className="filter-label">Explore by genre</span>
            <select
              aria-label="Filter books by genre"
              value={genreId}
              onChange={(event) => setGenreId(event.target.value)}
              disabled={genresLoading || genresError !== ""}
            >
              <option value="">All genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {genresError && (
          <p className="inline-notice" role="status">
            Genre filters are unavailable right now. You can still browse all books.
          </p>
        )}

        <BookGrid genreId={genreId} search={search} />
      </section>
    </main>
  );
}
