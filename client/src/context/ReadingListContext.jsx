import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";

const STORAGE_KEY = "library-reading-list";
const ReadingListContext = createContext(null);

function restoreReadingList() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (book) => book && typeof book.id === "string" && typeof book.title === "string",
      );
    }

    console.error("Saved reading list was not a list; starting with an empty list.");
    return [];
  } catch (error) {
    console.error("Could not restore the reading list from local storage.", error);
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK":
      if (!action.book?.id) {
        throw new Error("ADD_BOOK requires a book with an id.");
      }
      return state.some((book) => book.id === action.book.id)
        ? state
        : [...state, action.book];
    case "REMOVE_BOOK":
      return state.filter((book) => book.id !== action.id);
    case "CLEAR_LIST":
      return [];
    default:
      throw new Error(`Unknown reading list action: ${action.type}`);
  }
}

export function ReadingListProvider({ children }) {
  const [books, dispatch] = useReducer(
    readingListReducer,
    undefined,
    restoreReadingList,
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch (error) {
      console.error("Could not persist the reading list to local storage.", error);
    }
  }, [books]);

  const value = useMemo(
    () => ({
      books,
      count: books.length,
      addBook: (book) => dispatch({ type: "ADD_BOOK", book }),
      removeBook: (id) => dispatch({ type: "REMOVE_BOOK", id }),
      clearList: () => dispatch({ type: "CLEAR_LIST" }),
    }),
    [books],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error("useReadingList must be used within a ReadingListProvider.");
  }
  return context;
}
