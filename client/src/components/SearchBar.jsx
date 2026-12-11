import { useEffect, useState } from "react";

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      onSearch(value.trim());
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [value, onSearch]);

  return (
    <label className="search-bar">
      <span className="filter-label">Search the collection</span>
      <span className="search-input-wrap">
        <svg
          className="search-icon"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.2 4.2" />
        </svg>
        <input
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Try a title or an author"
          aria-label="Search book titles and authors"
        />
        {value && (
          <button
            className="clear-search"
            type="button"
            onClick={() => setValue("")}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </span>
    </label>
  );
}
