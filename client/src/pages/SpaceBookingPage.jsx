import { useState } from "react";
import { Link } from "react-router-dom";
import { appendLocalRequest } from "../localRequests.js";

const spaces = [
  { id: "quiet-reading-room", name: "Quiet reading room" },
  { id: "study-room", name: "Study room" },
  { id: "group-study-room", name: "Group study room" },
];

function getLocalDateValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [spaceId, setSpaceId] = useState(spaces[0].id);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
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

    try {
      appendLocalRequest("library_space_bookings", {
        spaceId,
        spaceName: space.name,
        date,
        startTime,
        endTime,
        submittedAt: new Date().toISOString(),
      });
      setMessage(
        "Your booking request is saved on this device. Please wait for library staff to confirm the space.",
      );
    } catch (requestError) {
      setError(requestError.message || "The booking could not be saved.");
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
            >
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
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="form-success" role="status">{message}</p>}
          <button className="primary-button" type="submit">
            Request this space
          </button>
          <p className="local-only-note">
            Booking requests are currently stored on this device, not sent to the library.
          </p>
        </form>
      </section>
    </main>
  );
}
