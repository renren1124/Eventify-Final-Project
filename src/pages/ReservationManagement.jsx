
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  addDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import "./ReservationManagement.css";

const emptyForm = {
  organizationId: "",
  roomId: "",
  event: "",
  date: "",
  startTime: "",
  endTime: "",
  participants: "",
  purpose: "",
};

function ReservationManagement() {
  const { role, userProfile, currentUser } = useAuth();

  const [reservations, setReservations] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [formData, setFormData] = useState(emptyForm);

  const [showForm, setShowForm] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isAdminOrProfessor =
    role === "admin" || role === "professor";

  const isOfficer = role === "organization_officer";

  useEffect(() => {
    let active = true;

    async function loadReservations() {
      try {
        let reservationQuery = null;

        if (isAdminOrProfessor) {
          reservationQuery = collection(db, "reservations");
        } else if (isOfficer && userProfile?.organizationId) {
          reservationQuery = query(
            collection(db, "reservations"),
            where("organizationId", "==", userProfile.organizationId)
          );
        }

        if (reservationQuery) {
          const snapshot = await getDocs(reservationQuery);

          if (active) {
            setReservations(
              snapshot.docs.map((item) => ({
                id: item.id,
                ...item.data(),
              }))
            );
          }
        }
      } catch (err) {
        console.error("Error loading reservations:", err);

        if (active) {
          setError("Unable to load reservation requests.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    async function loadOrganizations() {
      try {
        const snapshot = await getDocs(collection(db, "organizations"));

        if (active) {
          setOrganizations(
            snapshot.docs.map((item) => ({
              id: item.id,
              ...item.data(),
            }))
          );
        }
      } catch (err) {
        console.error("Error loading organizations:", err);

        if (active) {
          setError("Unable to load organizations. Check your permissions.");
        }
      }
    }

    async function loadRooms() {
      try {
        const snapshot = await getDocs(collection(db, "rooms"));

        if (active) {
          setRooms(
            snapshot.docs.map((item) => ({
              id: item.id,
              ...item.data(),
            }))
          );
        }
      } catch (err) {
        console.error("Error loading rooms:", err);

        if (active) {
          setError("Unable to load rooms. Check your permissions.");
        }
      }
    }

    async function loadData() {
      await Promise.all([
        loadReservations(),
        loadOrganizations(),
        loadRooms(),
      ]);
    }

    loadData();

    return () => {
      active = false;
    };
  }, [isAdminOrProfessor, isOfficer, userProfile?.organizationId]);

  const pendingCount = reservations.filter(
    (item) => item.status === "Pending"
  ).length;

  const approvedCount = reservations.filter(
    (item) => item.status === "Approved"
  ).length;

  const rejectedCount = reservations.filter(
    (item) => item.status === "Rejected"
  ).length;

  const filteredReservations = reservations.filter((item) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (item.organization || "").toLowerCase().includes(search) ||
      (item.event || "").toLowerCase().includes(search) ||
      (item.room || "").toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const availableRooms = rooms.filter(
    (room) => room.status === "Available"
  );

  const availableOrganizations = organizations.filter(
    (organization) =>
      organization.status?.toLowerCase() !== "inactive"
  );

  function formatDate(date) {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function openForm() {
    setFormData({
      ...emptyForm,
      organizationId: isOfficer
        ? userProfile?.organizationId || ""
        : "",
    });

    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setFormData(emptyForm);
    setError("");
  }

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function refreshReservations() {
    let reservationQuery;

    if (isAdminOrProfessor) {
      reservationQuery = collection(db, "reservations");
    } else {
      reservationQuery = query(
        collection(db, "reservations"),
        where("organizationId", "==", userProfile.organizationId)
      );
    }

    const snapshot = await getDocs(reservationQuery);

    setReservations(
      snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }))
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!currentUser || saving) return;

    const selectedOrganization = organizations.find(
      (item) => item.id === formData.organizationId
    );

    const selectedRoom = rooms.find(
      (item) => item.id === formData.roomId
    );

    if (!selectedOrganization || !selectedRoom) {
      setError("Please select a valid organization and room.");
      return;
    }

    if (
      isOfficer &&
      formData.organizationId !== userProfile?.organizationId
    ) {
      setError("You can only submit requests for your assigned organization.");
      return;
    }

    if (!formData.event.trim() || !formData.purpose.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (!formData.date || !formData.startTime || !formData.endTime) {
      setError("Please complete the reservation schedule.");
      return;
    }

    if (formData.startTime >= formData.endTime) {
      setError("End time must be later than start time.");
      return;
    }

    const participantCount = Number(formData.participants);

    if (!Number.isInteger(participantCount) || participantCount < 1) {
      setError("Please enter a valid number of participants.");
      return;
    }

    if (participantCount > Number(selectedRoom.capacity)) {
      setError(
        `This room can only accommodate ${selectedRoom.capacity} participants.`
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      await addDoc(collection(db, "reservations"), {
        organizationId: selectedOrganization.id,
        organization: selectedOrganization.name,
        roomId: selectedRoom.id,
        room: selectedRoom.name,
        event: formData.event.trim(),
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        participants: participantCount,
        purpose: formData.purpose.trim(),
        status: "Pending",
        requestedBy: currentUser.uid,
        createdAt: serverTimestamp(),
      });

      closeForm();
      window.alert("Reservation request submitted successfully!");

      try {
        await refreshReservations();
      } catch (refreshError) {
        console.error("Error refreshing reservations:", refreshError);
      }
    } catch (err) {
      console.error("Error submitting reservation:", err);
      setError(
        "Unable to submit reservation request. Please check your Firebase permissions."
      );
    } finally {
      setSaving(false);
    }
  }

  function timesOverlap(startA, endA, startB, endB) {
    return startA < endB && startB < endA;
  }

  async function handleApproval(reservationId, newStatus) {
    if (!isAdminOrProfessor || saving) return;

    const reservation = reservations.find(
      (item) => item.id === reservationId
    );

    if (!reservation) return;

    if (newStatus === "Approved") {
      if (
        !reservation.room &&
        !reservation.roomId
      ) {
        window.alert("This reservation has no assigned room.");
        return;
      }

      if (
        !reservation.date ||
        !reservation.startTime ||
        !reservation.endTime ||
        reservation.startTime >= reservation.endTime
      ) {
        window.alert("This reservation has incomplete schedule information.");
        return;
      }

      const hasConflict = reservations.some((other) => {
        if (other.id === reservationId) return false;
        if (other.status !== "Approved") return false;

        const sameRoom =
          (other.roomId || other.room) ===
          (reservation.roomId || reservation.room);

        if (!sameRoom || other.date !== reservation.date) {
          return false;
        }

        return timesOverlap(
          reservation.startTime,
          reservation.endTime,
          other.startTime,
          other.endTime
        );
      });

      if (hasConflict) {
        window.alert(
          "This room already has an approved reservation during the selected time."
        );
        return;
      }
    }

    setSaving(true);

    try {
      await updateDoc(doc(db, "reservations", reservationId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });

      setReservations((previous) =>
        previous.map((item) =>
          item.id === reservationId
            ? { ...item, status: newStatus }
            : item
        )
      );

      setSelectedReservation((previous) =>
        previous?.id === reservationId
          ? { ...previous, status: newStatus }
          : previous
      );

      window.alert(`Reservation ${newStatus.toLowerCase()} successfully!`);
    } catch (err) {
      console.error("Error updating reservation:", err);
      window.alert("Unable to update reservation. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="reservation-page">
      <section className="reservation-heading">
        <div>
          <p className="reservation-label">ADMINISTRATION</p>
          <h1>Reservation Management</h1>
          <p>
            Submit, review, approve, and manage campus room reservation requests.
          </p>
        </div>

        {(isAdminOrProfessor || isOfficer) && (
          <button
            className="reservation-add-btn"
            onClick={openForm}
          >
            + Add Reservation Request
          </button>
        )}
      </section>

      {error && <p className="reservation-error">{error}</p>}

      <section className="reservation-statistics">
        <div className="reservation-stat-card">
          <span className="reservation-stat-icon">📋</span>
          <div>
            <h2>{reservations.length}</h2>
            <p>Total Requests</p>
          </div>
        </div>

        <div className="reservation-stat-card">
          <span className="reservation-stat-icon">⏳</span>
          <div>
            <h2>{pendingCount}</h2>
            <p>Pending Requests</p>
          </div>
        </div>

        <div className="reservation-stat-card">
          <span className="reservation-stat-icon">✅</span>
          <div>
            <h2>{approvedCount}</h2>
            <p>Approved Requests</p>
          </div>
        </div>

        <div className="reservation-stat-card">
          <span className="reservation-stat-icon">❌</span>
          <div>
            <h2>{rejectedCount}</h2>
            <p>Rejected Requests</p>
          </div>
        </div>
      </section>

      <section className="reservation-list-section">
        <div className="reservation-list-heading">
          <div>
            <h2>Room Reservation Requests</h2>
            <p>Review the details and update each request's status.</p>
          </div>

          <div className="reservation-filters">
            <input
              type="search"
              placeholder="Search reservations..."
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
            </select>
          </div>
        </div>

        <div className="reservation-table-wrapper">
          <table className="reservation-table">
            <thead>
              <tr>
                <th>Organization / Event</th>
                <th>Requested Room</th>
                <th>Date</th>
                <th>Schedule</th>
                <th>Participants</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="reservation-empty">
                    Loading reservations...
                  </td>
                </tr>
              ) : filteredReservations.length > 0 ? (
                filteredReservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td>
                      <div className="reservation-name-cell">
                        <strong>
                          {reservation.organization || "Not specified"}
                        </strong>
                        <small>{reservation.event || "Not specified"}</small>
                      </div>
                    </td>

                    <td>{reservation.room || "Not specified"}</td>
                    <td>{formatDate(reservation.date)}</td>

                    <td>
                      {reservation.startTime || "--:--"} –{" "}
                      {reservation.endTime || "--:--"}
                    </td>

                    <td>{reservation.participants ?? 0}</td>

                    <td>
                      <span
                        className={`reservation-status reservation-${(
                          reservation.status || "Pending"
                        ).toLowerCase()}`}
                      >
                        {reservation.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <div className="reservation-actions">
                        <button
                          className="reservation-view-btn"
                          onClick={() => setSelectedReservation(reservation)}
                        >
                          View
                        </button>

                        {isAdminOrProfessor &&
                          reservation.status === "Pending" && (
                            <>
                              <button
                                className="reservation-approve-btn"
                                onClick={() =>
                                  handleApproval(reservation.id, "Approved")
                                }
                                disabled={saving}
                              >
                                Approve
                              </button>

                              <button
                                className="reservation-reject-btn"
                                onClick={() =>
                                  handleApproval(reservation.id, "Rejected")
                                }
                                disabled={saving}
                              >
                                Reject
                              </button>
                            </>
                          )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="reservation-empty">
                    No reservation requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div
          className="reservation-modal-overlay"
          onClick={closeForm}
        >
          <div
            className="reservation-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="reservation-modal-heading">
              <div>
                <p className="reservation-label">NEW REQUEST</p>
                <h2>Add Reservation Request</h2>
              </div>

              <button
                className="reservation-close-btn"
                onClick={closeForm}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="reservation-form-grid">
                <div className="reservation-form-group">
                  <label htmlFor="reservation-organization">
                    Organization
                  </label>

                  {isOfficer ? (
                    <input
                      id="reservation-organization"
                      value={
                        organizations.find(
                          (item) => item.id === userProfile?.organizationId
                        )?.name || "Your assigned organization"
                      }
                      disabled
                    />
                  ) : (
                    <select
                      id="reservation-organization"
                      name="organizationId"
                      value={formData.organizationId}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Organization</option>
                      {availableOrganizations.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="reservation-form-group">
                  <label htmlFor="reservation-event">Event Name</label>
                  <input
                    id="reservation-event"
                    name="event"
                    value={formData.event}
                    onChange={handleInputChange}
                    placeholder="Enter event name"
                    required
                  />
                </div>

                <div className="reservation-form-group">
                  <label htmlFor="reservation-room">Requested Room</label>
                  <select
                    id="reservation-room"
                    name="roomId"
                    value={formData.roomId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Available Room</option>
                    {availableRooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name} — Capacity: {room.capacity}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="reservation-form-group">
                  <label htmlFor="reservation-date">Reservation Date</label>
                  <input
                    id="reservation-date"
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    min={new Date().toLocaleDateString("en-CA")}
                    required
                  />
                </div>

                <div className="reservation-form-group">
                  <label htmlFor="reservation-start">Start Time</label>
                  <input
                    id="reservation-start"
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="reservation-form-group">
                  <label htmlFor="reservation-end">End Time</label>
                  <input
                    id="reservation-end"
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="reservation-form-group">
                  <label htmlFor="reservation-participants">
                    Expected Participants
                  </label>
                  <input
                    id="reservation-participants"
                    type="number"
                    name="participants"
                    value={formData.participants}
                    onChange={handleInputChange}
                    min="1"
                    placeholder="Enter number of participants"
                    required
                  />
                </div>

                <div className="reservation-form-group reservation-full-width">
                  <label htmlFor="reservation-purpose">Purpose</label>
                  <textarea
                    id="reservation-purpose"
                    name="purpose"
                    value={formData.purpose}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Describe the purpose of the reservation"
                    required
                  />
                </div>
              </div>

              {error && <p className="reservation-error">{error}</p>}

              <div className="reservation-form-actions">
                <button
                  type="button"
                  className="reservation-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="reservation-approve-btn"
                  disabled={saving}
                >
                  {saving ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedReservation && (
        <div
          className="reservation-modal-overlay"
          onClick={() => setSelectedReservation(null)}
        >
          <div
            className="reservation-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="reservation-modal-heading">
              <div>
                <p className="reservation-label">REQUEST DETAILS</p>
                <h2>Reservation Information</h2>
              </div>

              <button
                className="reservation-close-btn"
                onClick={() => setSelectedReservation(null)}
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="reservation-detail-list">
              <div>
                <span>Organization</span>
                <strong>
                  {selectedReservation.organization || "Not specified"}
                </strong>
              </div>

              <div>
                <span>Event Name</span>
                <strong>
                  {selectedReservation.event || "Not specified"}
                </strong>
              </div>

              <div>
                <span>Requested Room</span>
                <strong>
                  {selectedReservation.room || "Not specified"}
                </strong>
              </div>

              <div>
                <span>Reservation Date</span>
                <strong>{formatDate(selectedReservation.date)}</strong>
              </div>

              <div>
                <span>Time</span>
                <strong>
                  {selectedReservation.startTime || "--:--"} –{" "}
                  {selectedReservation.endTime || "--:--"}
                </strong>
              </div>

              <div>
                <span>Expected Participants</span>
                <strong>
                  {selectedReservation.participants ?? 0} people
                </strong>
              </div>

              <div>
                <span>Purpose</span>
                <strong>
                  {selectedReservation.purpose || "Not specified"}
                </strong>
              </div>

              <div>
                <span>Current Status</span>
                <strong
                  className={`reservation-detail-status reservation-${(
                    selectedReservation.status || "Pending"
                  ).toLowerCase()}`}
                >
                  {selectedReservation.status || "Pending"}
                </strong>
              </div>
            </div>

            {isAdminOrProfessor &&
              selectedReservation.status === "Pending" && (
                <div className="reservation-modal-actions">
                  <button
                    className="reservation-reject-btn"
                    onClick={() =>
                      handleApproval(selectedReservation.id, "Rejected")
                    }
                    disabled={saving}
                  >
                    Reject Request
                  </button>

                  <button
                    className="reservation-approve-btn"
                    onClick={() =>
                      handleApproval(selectedReservation.id, "Approved")
                    }
                    disabled={saving}
                  >
                    Approve Request
                  </button>
                </div>
              )}
          </div>
        </div>
      )}
    </main>
  );
}

export default ReservationManagement;
