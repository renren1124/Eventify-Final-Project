
import { useState } from "react";
import "./EventManagement.css";

const initialEvents = [
  {
    id: 1,
    title: "Programming Workshop",
    organization: "Computer Science Society",
    date: "2027-01-15",
    startTime: "09:00",
    endTime: "12:00",
    venue: "Computer Laboratory 1",
    participants: 35,
    description: "A hands-on workshop introducing students to programming.",
    status: "Approved",
  },
  {
    id: 2,
    title: "University Sports Festival",
    organization: "Sports Club",
    date: "2027-01-20",
    startTime: "08:00",
    endTime: "17:00",
    venue: "University Gymnasium",
    participants: 200,
    description: "A university-wide sports and recreational event.",
    status: "Pending",
  },
  {
    id: 3,
    title: "Cultural Celebration",
    organization: "Arts and Culture Club",
    date: "2027-01-25",
    startTime: "13:00",
    endTime: "17:00",
    venue: "University Auditorium",
    participants: 150,
    description: "A celebration of culture, creativity, and student talent.",
    status: "Rejected",
  },
  {
    id: 4,
    title: "Student Leadership Seminar",
    organization: "Student Government",
    date: "2027-02-05",
    startTime: "10:00",
    endTime: "15:00",
    venue: "Conference Room A",
    participants: 80,
    description: "A seminar about leadership and student involvement.",
    status: "Pending",
  },
];

const emptyEvent = {
  title: "",
  organization: "",
  date: "",
  startTime: "",
  endTime: "",
  venue: "",
  participants: "",
  description: "",
  status: "Pending",
};

function EventManagement() {
  const [events, setEvents] = useState(initialEvents);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyEvent);

  const pendingCount = events.filter(
    (event) => event.status === "Pending"
  ).length;

  const approvedCount = events.filter(
    (event) => event.status === "Approved"
  ).length;

  const completedCount = events.filter(
    (event) => event.status === "Completed"
  ).length;

  const filteredEvents = events.filter((event) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      event.title.toLowerCase().includes(search) ||
      event.organization.toLowerCase().includes(search) ||
      event.venue.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || event.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  function formatDate(date) {
    if (!date) return "";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function openAddForm() {
    setEditingId(null);
    setFormData(emptyEvent);
    setShowForm(true);
  }

  function openEditForm(event) {
    setEditingId(event.id);
    setFormData({
      ...event,
      participants: String(event.participants),
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyEvent);
  }

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (formData.endTime <= formData.startTime) {
      window.alert("The end time must be later than the start time.");
      return;
    }

    const eventData = {
      ...formData,
      participants: Number(formData.participants),
    };

    if (editingId !== null) {
      setEvents((previous) =>
        previous.map((item) =>
          item.id === editingId ? { ...eventData, id: editingId } : item
        )
      );
      window.alert("Event updated successfully!");
    } else {
      const newEvent = {
        ...eventData,
        id: Date.now(),
        status: "Pending",
      };

      setEvents((previous) => [...previous, newEvent]);
      window.alert("Event created and submitted for approval!");
    }

    closeForm();
  }

  function updateEventStatus(eventId, newStatus) {
    setEvents((previous) =>
      previous.map((event) =>
        event.id === eventId
          ? { ...event, status: newStatus }
          : event
      )
    );

    setSelectedEvent((previous) =>
      previous?.id === eventId
        ? { ...previous, status: newStatus }
        : previous
    );

    window.alert(`Event marked as ${newStatus.toLowerCase()}!`);
  }

  function deleteEvent(eventId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    setEvents((previous) =>
      previous.filter((event) => event.id !== eventId)
    );

    setSelectedEvent(null);
    window.alert("Event deleted successfully!");
  }

  return (
    <main className="event-management-page">
      <section className="event-management-heading">
        <div>
          <p className="event-management-label">EVENT ADMINISTRATION</p>
          <h1>Event Management</h1>
          <p>
            Create, organize, and manage campus events and proposals.
          </p>
        </div>

        <button className="add-event-btn" onClick={openAddForm}>
          + Create New Event
        </button>
      </section>

      <section className="event-management-statistics">
        <div className="event-management-stat-card">
          <span className="event-management-stat-icon">📅</span>
          <div>
            <h2>{events.length}</h2>
            <p>Total Events</p>
          </div>
        </div>

        <div className="event-management-stat-card">
          <span className="event-management-stat-icon">⏳</span>
          <div>
            <h2>{pendingCount}</h2>
            <p>Pending Approval</p>
          </div>
        </div>

        <div className="event-management-stat-card">
          <span className="event-management-stat-icon">✅</span>
          <div>
            <h2>{approvedCount}</h2>
            <p>Approved Events</p>
          </div>
        </div>

        <div className="event-management-stat-card">
          <span className="event-management-stat-icon">🏁</span>
          <div>
            <h2>{completedCount}</h2>
            <p>Completed Events</p>
          </div>
        </div>
      </section>

      <section className="event-management-list">
        <div className="event-management-list-heading">
          <div>
            <h2>Campus Events</h2>
            <p>View and manage all submitted event proposals.</p>
          </div>

          <div className="event-management-filters">
            <input
              type="search"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="event-management-table-wrapper">
          <table className="event-management-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Organization</th>
                <th>Date</th>
                <th>Venue</th>
                <th>Participants</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEvents.length > 0 ? (
                filteredEvents.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <div className="event-management-name">
                        <strong>{event.title}</strong>
                        <small>{event.startTime} – {event.endTime}</small>
                      </div>
                    </td>

                    <td>{event.organization}</td>
                    <td>{formatDate(event.date)}</td>
                    <td>{event.venue}</td>
                    <td>{event.participants}</td>

                    <td>
                      <span
                        className={`event-management-status status-${event.status.toLowerCase()}`}
                      >
                        {event.status}
                      </span>
                    </td>

                    <td>
                      <div className="event-management-actions">
                        <button
                          className="event-action-view"
                          onClick={() => setSelectedEvent(event)}
                        >
                          View
                        </button>

                        <button
                          className="event-action-edit"
                          onClick={() => openEditForm(event)}
                        >
                          Edit
                        </button>

                        <button
                          className="event-action-delete"
                          onClick={() => deleteEvent(event.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="event-management-empty">
                    No events found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="event-management-overlay" onClick={closeForm}>
          <div
            className="event-management-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="event-management-modal-heading">
              <div>
                <p className="event-management-label">
                  EVENT INFORMATION
                </p>
                <h2>{editingId ? "Edit Event" : "Create New Event"}</h2>
              </div>

              <button
                type="button"
                className="event-management-close"
                onClick={closeForm}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="event-management-form-grid">
                <div className="event-management-form-group full-width">
                  <label>Event Title</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter event title"
                    required
                  />
                </div>

                <div className="event-management-form-group">
                  <label>Organizing Organization</label>
                  <input
                    type="text"
                    name="organization"
                    value={formData.organization}
                    onChange={handleInputChange}
                    placeholder="Enter organization name"
                    required
                  />
                </div>

                <div className="event-management-form-group">
                  <label>Venue</label>
                  <input
                    type="text"
                    name="venue"
                    value={formData.venue}
                    onChange={handleInputChange}
                    placeholder="Enter event venue"
                    required
                  />
                </div>

                <div className="event-management-form-group">
                  <label>Event Date</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="event-management-form-group">
                  <label>Expected Participants</label>
                  <input
                    type="number"
                    name="participants"
                    value={formData.participants}
                    onChange={handleInputChange}
                    min="1"
                    placeholder="Number of participants"
                    required
                  />
                </div>

                <div className="event-management-form-group">
                  <label>Start Time</label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="event-management-form-group">
                  <label>End Time</label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="event-management-form-group full-width">
                  <label>Event Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe the event..."
                    rows="4"
                    required
                  />
                </div>
              </div>

              <div className="event-management-form-actions">
                <button
                  type="button"
                  className="event-management-cancel"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button type="submit" className="event-management-save">
                  {editingId ? "Save Changes" : "Submit Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedEvent && (
        <div
          className="event-management-overlay"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="event-management-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="event-management-modal-heading">
              <div>
                <p className="event-management-label">EVENT DETAILS</p>
                <h2>{selectedEvent.title}</h2>
              </div>

              <button
                className="event-management-close"
                onClick={() => setSelectedEvent(null)}
              >
                ×
              </button>
            </div>

            <div className="event-management-details">
              <p>
                <strong>Organization:</strong> {selectedEvent.organization}
              </p>
              <p>
                <strong>Date:</strong> {formatDate(selectedEvent.date)}
              </p>
              <p>
                <strong>Time:</strong> {selectedEvent.startTime} – {selectedEvent.endTime}
              </p>
              <p>
                <strong>Venue:</strong> {selectedEvent.venue}
              </p>
              <p>
                <strong>Expected Participants:</strong> {selectedEvent.participants}
              </p>
              <p>
                <strong>Description:</strong> {selectedEvent.description}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={`event-management-status status-${selectedEvent.status.toLowerCase()}`}
                >
                  {selectedEvent.status}
                </span>
              </p>
            </div>

            <div className="event-management-form-actions">
              {selectedEvent.status === "Pending" && (
                <>
                  <button
                    className="event-management-reject"
                    onClick={() =>
                      updateEventStatus(selectedEvent.id, "Rejected")
                    }
                  >
                    Reject
                  </button>

                  <button
                    className="event-management-save"
                    onClick={() =>
                      updateEventStatus(selectedEvent.id, "Approved")
                    }
                  >
                    Approve
                  </button>
                </>
              )}

              {selectedEvent.status === "Approved" && (
                <>
                  <button
                    className="event-management-reject"
                    onClick={() =>
                      updateEventStatus(selectedEvent.id, "Cancelled")
                    }
                  >
                    Cancel Event
                  </button>

                  <button
                    className="event-management-save"
                    onClick={() =>
                      updateEventStatus(selectedEvent.id, "Completed")
                    }
                  >
                    Mark Completed
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default EventManagement;
