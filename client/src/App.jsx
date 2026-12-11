import { Link, Route, Routes } from "react-router-dom";
import BorrowRequestPage from "./pages/BorrowRequestPage.jsx";
import BookDetail from "./pages/BookDetail.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ReadingListPage from "./pages/ReadingListPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import SpaceBookingPage from "./pages/SpaceBookingPage.jsx";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ReadingListProvider } from "./context/ReadingListContext.jsx";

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
    <AuthProvider>
      <ReadingListProvider>
        <div className="site-shell">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/reading-list" element={<ReadingListPage />} />
            <Route
              path="/borrow"
              element={
                <ProtectedRoute>
                  <BorrowRequestPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/spaces/book"
              element={
                <ProtectedRoute>
                  <SpaceBookingPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <footer className="site-footer">
            <span>Good books make good company.</span>
            <span>THE READING ROOM · EST. 2025</span>
          </footer>
        </div>
      </ReadingListProvider>
    </AuthProvider>
  );
}
