
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import "./EventRegistration.css";

function EventRegistration() {
  const { currentUser, userProfile } = useAuth();

  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [activeTab, setActiveTab] = useState("All Events");
  const [loading, setLoading] = useState(true);
  const [savingEventId, setSavingEventId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      try {
        setError("");

        const [eventSnapshot, registrationSnapshot] =
          await Promise.all([
            getDocs(collection(db, "events")),
            getDocs(collection(db, "registrations")),
          ]);

        if (!isMounted) return;

        const registrationData = registrationSnapshot.docs.map(
          (item) => ({
            id: item.id,
            ...item.data(),
          })
        );

        const eventData = eventSnapshot.docs
          .map((item) => ({
            id: item.id,
            ...item.data(),
          }))
          .filter((event) => event.status === "Approved")
          .map((event) => {
            const eventRegistrations = registrationData.filter(
              (registration) => registration.eventId === event.id
            );

            return {
              ...event,
              category: event.category || "General",

              // Maximum capacity saved in Event Management
              capacity: Number(event.participants || 0),

              // Actual number of registered students
              registrationCount: eventRegistrations.length,

              time:
                event.time ||
                `${event.startTime || "TBA"} - ${
                  event.endTime || "TBA"
                }`,
            };
          });

        setEvents(eventData);

        setRegistrations(
          registrationData.filter(
            (registration) =>
              registration.userId === currentUser.uid
          )
        );
      } catch (err) {
        console.error("Error loading registration data:", err);

        if (isMounted) {
          setError(
            "Unable to load events. Please check your connection and try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    if (currentUser) {
      fetchData();
    }

    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  const filteredEvents = events.filter((event) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (event.title || "").toLowerCase().includes(search) ||
      (event.organization || "").toLowerCase().includes(search) ||
      (event.venue || "").toLowerCase().includes(search);

    const matchesCategory =
      categoryFilter === "All" ||
      event.category === categoryFilter;

    const registered = registrations.some(
      (registration) => registration.eventId === event.id
    );

    const matchesTab =
      activeTab === "All Events" ||
      (activeTab === "My Registrations" && registered);

    return matchesSearch && matchesCategory && matchesTab;
  });

  const registeredCount = registrations.length;

  const availableCount = events.filter(
    (event) => event.registrationCount < event.capacity
  ).length;

  function formatDate(date) {
    if (!date) return "Date to be announced";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-US",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    );
  }

  async function refreshData() {
    const [eventSnapshot, registrationSnapshot] =
      await Promise.all([
        getDocs(collection(db, "events")),
        getDocs(collection(db, "registrations")),
      ]);

    const registrationData = registrationSnapshot.docs.map(
      (item) => ({
        id: item.id,
        ...item.data(),
      })
    );

    const eventData = eventSnapshot.docs
      .map((item) => ({
        id: item.id,
        ...item.data(),
      }))
      .filter((event) => event.status === "Approved")
      .map((event) => {
        const eventRegistrations = registrationData.filter(
          (registration) => registration.eventId === event.id
        );

        return {
          ...event,
          category: event.category || "General",
          capacity: Number(event.participants || 0),
          registrationCount: eventRegistrations.length,
          time:
            event.time ||
            `${event.startTime || "TBA"} - ${
              event.endTime || "TBA"
            }`,
        };
      });

    setEvents(eventData);

    setRegistrations(
      registrationData.filter(
        (registration) => registration.userId === currentUser.uid
      )
    );

    setSelectedEvent((previous) => {
      if (!previous) return null;

      return (
        eventData.find((event) => event.id === previous.id) ||
        null
      );
    });
  }

  async function handleRegister(eventId) {
    const event = events.find((item) => item.id === eventId);

    if (!event || !currentUser) return;

    if (
      registrations.some(
        (registration) => registration.eventId === eventId
      )
    ) {
      window.alert("You are already registered for this event.");
      return;
    }

    if (event.registrationCount >= event.capacity) {
      window.alert(
        "Sorry, this event has reached its participant limit."
      );
      return;
    }

    try {
      setSavingEventId(eventId);
      setError("");

      const registrationId = `${eventId}_${currentUser.uid}`;

      await setDoc(doc(db, "registrations", registrationId), {
        eventId,
        userId: currentUser.uid,
        eventTitle: event.title,
        organizationId: event.organizationId || "",
        userName:
          userProfile?.fullName ||
          currentUser.displayName ||
          "Student",
        studentId: userProfile?.studentId || "",
        email: userProfile?.email || currentUser.email || "",
        createdAt: serverTimestamp(),
      });

      window.alert(
        "You have successfully registered for this event!"
      );

      await refreshData();
    } catch (err) {
      console.error("Registration error:", err);
      setError(
        "Unable to complete your registration. Please try again."
      );
    } finally {
      setSavingEventId(null);
    }
  }

  async function handleCancelRegistration(eventId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel your registration?"
    );

    if (!confirmed || !currentUser) return;

    try {
      setSavingEventId(eventId);
      setError("");

      const registrationId = `${eventId}_${currentUser.uid}`;

      await deleteDoc(doc(db, "registrations", registrationId));

      window.alert("Your registration has been cancelled.");

      await refreshData();
    } catch (err) {
      console.error("Cancel registration error:", err);
      setError(
        "Unable to cancel your registration. Please try again."
      );
    } finally {
      setSavingEventId(null);
    }
  }

  function isRegistered(eventId) {
    return registrations.some(
      (registration) => registration.eventId === eventId
    );
  }

  return (
    <main className="event-registration-page">
      <section className="registration-hero">
        <div>
          <p className="registration-label">STUDENT PORTAL</p>
          <h1>Discover. Join. Experience.</h1>
          <p>
            Explore campus activities and register for events
            happening in your university.
          </p>
        </div>

        <div className="registration-hero-icon">🎓</div>
      </section>

      <section className="registration-statistics">
        <div className="registration-stat-card">
          <span>📅</span>
          <div>
            <h2>{events.length}</h2>
            <p>Available Events</p>
          </div>
        </div>

        <div className="registration-stat-card">
          <span>🎟️</span>
          <div>
            <h2>{registeredCount}</h2>
            <p>My Registrations</p>
          </div>
        </div>

        <div className="registration-stat-card">
          <span>✨</span>
          <div>
            <h2>{availableCount}</h2>
            <p>Events With Open Slots</p>
          </div>
        </div>
      </section>

      <section className="registration-events-section">
        <div className="registration-section-heading">
          <div>
            <h2>Explore Campus Events</h2>
            <p>
              Find an event that interests you and save your spot!
            </p>
          </div>
        </div>

        {error && (
          <p style={{ color: "#c23d3d", marginTop: "15px" }}>
            {error}
          </p>
        )}

        <div className="registration-controls">
          <div className="registration-tabs">
            <button
              className={activeTab === "All Events" ? "active" : ""}
              onClick={() => setActiveTab("All Events")}
            >
              All Events
            </button>

            <button
              className={
                activeTab === "My Registrations" ? "active" : ""
              }
              onClick={() => setActiveTab("My Registrations")}
            >
              My Registrations
            </button>
          </div>

          <div className="registration-filters">
            <input
              type="search"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
            >
              <option value="All">All Categories</option>
              <option value="Academic">Academic</option>
              <option value="Sports">Sports</option>
              <option value="Cultural">Cultural</option>
              <option value="Community">Community</option>
              <option value="General">General</option>
            </select>
          </div>
        </div>

        <div className="registration-event-grid">
          {loading ? (
            <div className="registration-empty">
              <h3>Loading events...</h3>
              <p>Please wait while we retrieve the events.</p>
            </div>
          ) : filteredEvents.length > 0 ? (
            filteredEvents.map((event) => {
              const registered = isRegistered(event.id);
              const isFull =
                event.registrationCount >= event.capacity;
              const isSaving = savingEventId === event.id;

              return (
                <article
                  className="registration-event-card"
                  key={event.id}
                >
                  <div className="registration-card-banner">
                    <span className="registration-category">
                      {event.category}
                    </span>
                    <span className="registration-card-icon">
                      🎉
                    </span>
                  </div>

                  <div className="registration-card-content">
                    <p className="registration-organization">
                      {event.organization}
                    </p>

                    <h3>{event.title}</h3>

                    <p className="registration-description">
                      {event.description}
                    </p>

                    <div className="registration-event-info">
                      <p>📅 {formatDate(event.date)}</p>
                      <p>🕒 {event.time}</p>
                      <p>📍 {event.venue}</p>
                      <p>
                        👥 {event.registrationCount} / {event.capacity} participants
                      </p>
                    </div>

                    <div className="registration-card-actions">
                      <button
                        className="registration-details-btn"
                        onClick={() => setSelectedEvent(event)}
                      >
                        View Details
                      </button>

                      {registered ? (
                        <button
                          className="registration-cancel-btn"
                          disabled={isSaving}
                          onClick={() =>
                            handleCancelRegistration(event.id)
                          }
                        >
                          {isSaving
                            ? "Please wait..."
                            : "Registered ✓"}
                        </button>
                      ) : (
                        <button
                          className="registration-join-btn"
                          disabled={isFull || isSaving}
                          onClick={() => handleRegister(event.id)}
                        >
                          {isSaving
                            ? "Please wait..."
                            : isFull
                              ? "Event Full"
                              : "Register"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="registration-empty">
              <span>📭</span>
              <h3>No events found</h3>
              <p>
                Try changing your search or category filter.
              </p>
            </div>
          )}
        </div>
      </section>

      {selectedEvent && (
        <div
          className="registration-modal-overlay"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="registration-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="registration-modal-heading">
              <div>
                <p className="registration-label">
                  EVENT INFORMATION
                </p>
                <h2>{selectedEvent.title}</h2>
              </div>

              <button
                className="registration-close-btn"
                onClick={() => setSelectedEvent(null)}
              >
                ×
              </button>
            </div>

            <p className="registration-modal-description">
              {selectedEvent.description}
            </p>

            <div className="registration-modal-details">
              <p>
                <strong>Organization:</strong>{" "}
                {selectedEvent.organization}
              </p>
              <p>
                <strong>Category:</strong>{" "}
                {selectedEvent.category}
              </p>
              <p>
                <strong>Date:</strong>{" "}
                {formatDate(selectedEvent.date)}
              </p>
              <p>
                <strong>Time:</strong> {selectedEvent.time}
              </p>
              <p>
                <strong>Venue:</strong> {selectedEvent.venue}
              </p>
              <p>
                <strong>Participants:</strong>{" "}
                {selectedEvent.registrationCount} /{" "}
                {selectedEvent.capacity}
              </p>
            </div>

            {isRegistered(selectedEvent.id) ? (
              <button
                className="registration-modal-cancel"
                disabled={savingEventId === selectedEvent.id}
                onClick={() =>
                  handleCancelRegistration(selectedEvent.id)
                }
              >
                {savingEventId === selectedEvent.id
                  ? "Please wait..."
                  : "Cancel My Registration"}
              </button>
            ) : (
              <button
                className="registration-modal-register"
                disabled={
                  selectedEvent.registrationCount >=
                    selectedEvent.capacity ||
                  savingEventId === selectedEvent.id
                }
                onClick={() =>
                  handleRegister(selectedEvent.id)
                }
              >
                {savingEventId === selectedEvent.id
                  ? "Please wait..."
                  : selectedEvent.registrationCount >=
                      selectedEvent.capacity
                    ? "Event Full"
                    : "Register for This Event"}
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default EventRegistration;
