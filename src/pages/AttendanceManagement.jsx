
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import "./AttendanceManagement.css";

function AttendanceManagement() {
  const { currentUser, userProfile, role } = useAuth();

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isAdminOrProfessor =
    role === "admin" || role === "professor";

  const organizationId = userProfile?.organizationId;

  useEffect(() => {
    let isMounted = true;

    async function fetchEvents() {
      try {
        setLoading(true);
        setError("");

        const [eventSnapshot, registrationSnapshot, attendanceSnapshot] =
          await Promise.all([
            getDocs(collection(db, "events")),
            getDocs(collection(db, "registrations")),
            getDocs(collection(db, "attendance")),
          ]);

        if (!isMounted) return;

        const allEvents = eventSnapshot.docs
          .map((item) => ({
            id: item.id,
            ...item.data(),
          }))
          .filter((event) => event.status === "Approved");

        const accessibleEvents = isAdminOrProfessor
          ? allEvents
          : allEvents.filter(
              (event) => event.organizationId === organizationId
            );

        const registrationData = registrationSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        const attendanceData = attendanceSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        const eventsWithParticipants = accessibleEvents.map((event) => {
          const eventRegistrations = registrationData.filter(
            (registration) => registration.eventId === event.id
          );

          const eventParticipants = eventRegistrations.map((registration) => {
            const attendanceRecord = attendanceData.find(
              (attendance) =>
                attendance.eventId === event.id &&
                attendance.userId === registration.userId
            );

            return {
              id: registration.userId,
              userId: registration.userId,
              name: registration.userName || "Student",
              studentId: registration.studentId || "Not provided",
              email: registration.email || "Not provided",
              status: attendanceRecord?.status || "Absent",
            };
          });

          return {
            ...event,
            participants: eventParticipants,
          };
        });

        setEvents(eventsWithParticipants);

        if (eventsWithParticipants.length > 0) {
          setSelectedEventId((previous) =>
            eventsWithParticipants.some((event) => event.id === previous)
              ? previous
              : eventsWithParticipants[0].id
          );
        } else {
          setSelectedEventId("");
        }
      } catch (err) {
        console.error("Error loading attendance:", err);

        if (isMounted) {
          setError(
            "Unable to load attendance records. Please check your Firestore permissions."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

if (!currentUser) {
  return () => {
    isMounted = false;
  };
}

if (isAdminOrProfessor || organizationId) {
  fetchEvents();
}

    return () => {
      isMounted = false;
    };
  }, [currentUser, role, organizationId, isAdminOrProfessor]);

  const selectedEvent = events.find(
    (event) => event.id === selectedEventId
  );

  const eventParticipants = selectedEvent?.participants || [];

  const filteredParticipants = eventParticipants.filter((participant) =>
    `${participant.name} ${participant.studentId} ${participant.email}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const presentCount = eventParticipants.filter(
    (participant) => participant.status === "Present"
  ).length;

  const absentCount = eventParticipants.filter(
    (participant) => participant.status === "Absent"
  ).length;

  async function updateAttendance(userId, newStatus) {
    if (!selectedEvent || !currentUser) return;

    try {
      setSaving(true);
      setError("");

      const participant = eventParticipants.find(
        (item) => item.userId === userId
      );

      const attendanceId = `${selectedEvent.id}_${userId}`;

      await setDoc(
        doc(db, "attendance", attendanceId),
        {
          eventId: selectedEvent.id,
          eventTitle: selectedEvent.title,
          organizationId: selectedEvent.organizationId || "",
          userId,
          studentName: participant?.name || "Student",
          studentId: participant?.studentId || "",
          email: participant?.email || "",
          status: newStatus,
          markedBy: currentUser.uid,
          updatedAt: serverTimestamp(),
        }
      );

      setEvents((previousEvents) =>
        previousEvents.map((event) =>
          event.id === selectedEventId
            ? {
                ...event,
                participants: event.participants.map((item) =>
                  item.userId === userId
                    ? { ...item, status: newStatus }
                    : item
                ),
              }
            : event
        )
      );
    } catch (err) {
      console.error("Error updating attendance:", err);
      setError("Unable to update attendance. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function markAllPresent() {
    if (!selectedEvent || eventParticipants.length === 0) return;

    try {
      setSaving(true);
      setError("");

      await Promise.all(
        eventParticipants.map((participant) =>
          setDoc(
            doc(
              db,
              "attendance",
              `${selectedEvent.id}_${participant.userId}`
            ),
            {
              eventId: selectedEvent.id,
              eventTitle: selectedEvent.title,
              organizationId: selectedEvent.organizationId || "",
              userId: participant.userId,
              studentName: participant.name,
              studentId: participant.studentId,
              email: participant.email,
              status: "Present",
              markedBy: currentUser.uid,
              updatedAt: serverTimestamp(),
            }
          )
        )
      );

      setEvents((previousEvents) =>
        previousEvents.map((event) =>
          event.id === selectedEventId
            ? {
                ...event,
                participants: event.participants.map((participant) => ({
                  ...participant,
                  status: "Present",
                })),
              }
            : event
        )
      );
    } catch (err) {
      console.error("Error marking all present:", err);
      setError("Unable to update all attendance records.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="attendance-page">
      <div className="attendance-header">
        <div>
          <p className="attendance-label">EVENTIFY MANAGEMENT</p>
          <h1>Attendance Management</h1>
          <p>Monitor and manage student attendance for campus events.</p>
        </div>
      </div>

      <section className="attendance-event-selector">
        <label htmlFor="attendance-event">Select Event</label>

        <select
          id="attendance-event"
          value={selectedEventId}
          onChange={(event) => {
            setSelectedEventId(event.target.value);
            setSearchTerm("");
          }}
          disabled={loading || events.length === 0}
        >
          {events.length === 0 && (
            <option value="">No approved events available</option>
          )}

          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.title}
            </option>
          ))}
        </select>

        <p>
          {selectedEvent?.date
            ? new Date(
                `${selectedEvent.date}T00:00:00`
              ).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : "No event selected"}
        </p>
      </section>

      {error && (
        <p style={{ color: "#d94b4b", marginBottom: "20px" }}>
          {error}
        </p>
      )}

      <section className="attendance-stats">
        <div className="attendance-stat-card">
          <span>Total Participants</span>
          <h2>{eventParticipants.length}</h2>
        </div>

        <div className="attendance-stat-card present-stat">
          <span>Present</span>
          <h2>{presentCount}</h2>
        </div>

        <div className="attendance-stat-card absent-stat">
          <span>Absent</span>
          <h2>{absentCount}</h2>
        </div>

        <div className="attendance-stat-card">
          <span>Attendance Rate</span>
          <h2>
            {eventParticipants.length
              ? Math.round(
                  (presentCount / eventParticipants.length) * 100
                )
              : 0}
            %
          </h2>
        </div>
      </section>

      <section className="attendance-table-section">
        <div className="attendance-table-header">
          <div>
            <h2>Registered Participants</h2>
            <p>Update the attendance status of each student.</p>
          </div>

          <button
            className="mark-all-btn"
            onClick={markAllPresent}
            disabled={
              loading ||
              saving ||
              eventParticipants.length === 0
            }
          >
            {saving ? "Saving..." : "Mark All Present"}
          </button>
        </div>

        <div className="attendance-search">
          <input
            type="text"
            placeholder="Search name, student ID, or email..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="attendance-table-wrapper">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Student ID</th>
                <th>Email Address</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="attendance-empty">
                    Loading attendance records...
                  </td>
                </tr>
              ) : filteredParticipants.length > 0 ? (
                filteredParticipants.map((participant) => (
                  <tr key={participant.userId}>
                    <td>{participant.name}</td>
                    <td>{participant.studentId}</td>
                    <td>{participant.email}</td>
                    <td>
                      <span
                        className={`attendance-status ${
                          participant.status === "Present"
                            ? "status-present"
                            : "status-absent"
                        }`}
                      >
                        {participant.status}
                      </span>
                    </td>
                    <td>
                      <div className="attendance-actions">
                        <button
                          className="present-btn"
                          disabled={saving}
                          onClick={() =>
                            updateAttendance(
                              participant.userId,
                              "Present"
                            )
                          }
                        >
                          Present
                        </button>

                        <button
                          className="absent-btn"
                          disabled={saving}
                          onClick={() =>
                            updateAttendance(
                              participant.userId,
                              "Absent"
                            )
                          }
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="attendance-empty">
                    {events.length === 0
                      ? "No approved events available."
                      : "No participants found for this event."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default AttendanceManagement;
