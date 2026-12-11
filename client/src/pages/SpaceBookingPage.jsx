import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJson, postJson } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

function getLocalDateValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const { token } = useAuth();
  const [spaces, setSpaces] = useState([]);
  const [spacesLoading, setSpacesLoading] = useState(true);
  const [spaceId, setSpaceId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getJson("/bookings/spaces", { signal: controller.signal })
      .then((items) => {
        if (!Array.isArray(items)) {
          throw new Error("The spaces response was not a list.");
        }
        setSpaces(items);
        setSpaceId(items[0]?.id || "");
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError.message || "Spaces could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSpacesLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (endTime <= startTime) {
      setError("Choose an end time later than the start time.");
      return;
    }

    const space = spaces.find((item) => item.id === spaceId);
    if (!space) {
      setError("Choose a valid space.");
      return;
    }

    const start = new Date(`${date}T${startTime}:00`);
    const end = new Date(`${date}T${endTime}:00`);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) {
      setError("Enter a valid date and time.");
      return;
    }

    setSubmitting(true);
    try {
      await postJson(
        "/bookings",
        {
          spaceId,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
        },
        { token },
      );
      setMessage("Your booking request was submitted for library staff to review.");
    } catch (requestError) {
      setError(requestError.message || "The booking could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-content booking-page">
      <Link className="back-link" to="/">
        <span aria-hidden="true">←</span> Back to the collection
      </Link>
      <section className="booking-layout">
        <div className="booking-copy">
          <span className="eyebrow">MAKE YOURSELF AT HOME</span>
          <h1>A little space to focus.</h1>
          <p>
            Choose a room and a time that works for you. We’ll save your request
            so the library team can confirm it.
          </p>
          <div className="booking-note">
            <span className="booking-note-mark" aria-hidden="true">✳</span>
            <span>Quiet corners, shared tables, and room to think.</span>
          </div>
        </div>

        <form className="booking-form" onSubmit={handleSubmit}>
          <h2>Request a space</h2>
          <label>
            Space
            <select
              value={spaceId}
              onChange={(event) => setSpaceId(event.target.value)}
              required
              disabled={spacesLoading || spaces.length === 0}
            >
              {spaces.length === 0 && <option value="">No spaces available</option>}
              {spaces.map((space) => (
                <option key={space.id} value={space.id}>{space.name}</option>
              ))}
            </select>
          </label>
          <label>
            Date
            <input
              type="date"
              value={date}
              min={getLocalDateValue()}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </label>
          <div className="time-fields">
            <label>
              Start time
              <input
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                required
              />
            </label>
            <label>
              End time
              <input
                type="time"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                required
              />
            </label>
          </div>
          {spacesLoading && <p className="form-note">Loading available spaces…</p>}
          {!spacesLoading && spaces.length === 0 && !error && (
            <p className="form-note">There are no spaces available to book.</p>
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="form-success" role="status">{message}</p>}
          <button
            className="primary-button"
            type="submit"
            disabled={spacesLoading || !spaces.length || submitting}
          >
            {submitting ? "Submitting…" : "Request this space"}
          </button>
        </form>
      </section>
    </main>
  );
}
