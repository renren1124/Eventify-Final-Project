
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import "./RoomManagement.css";

const emptyForm = {
  name: "",
  building: "",
  location: "",
  capacity: "",
  type: "Classroom",
  status: "Available",
  equipment: "",
};

function RoomManagement() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadRooms() {
    try {
      setError("");
      const snapshot = await getDocs(collection(db, "rooms"));

      setRooms(
        snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }))
      );
    } catch (err) {
      console.error("Error loading rooms:", err);
      setError("Unable to load rooms. Please try again.");
    } finally {
      setLoading(false);
    }
  }


useEffect(() => {
  let isMounted = true;

  async function fetchRooms() {
    try {
      setError("");

      const snapshot = await getDocs(collection(db, "rooms"));

      const roomList = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      if (isMounted) {
        setRooms(roomList);
      }
    } catch (err) {
      console.error("Error loading rooms:", err);

      if (isMounted) {
        setError("Unable to load rooms. Please try again.");
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  }

  fetchRooms();

  return () => {
    isMounted = false;
  };
}, []);


  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (room.name || "").toLowerCase().includes(search) ||
        (room.building || "").toLowerCase().includes(search) ||
        (room.type || "").toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || room.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [rooms, searchTerm, statusFilter]);

  const totalRooms = rooms.length;
  const availableRooms = rooms.filter(
    (room) => room.status === "Available"
  ).length;
  const maintenanceRooms = rooms.filter(
    (room) => room.status === "Maintenance"
  ).length;
  const unavailableRooms = rooms.filter(
    (room) => room.status === "Unavailable"
  ).length;

  function openAddModal() {
    setForm(emptyForm);
    setEditingId(null);
    setShowModal(true);
  }

  function openEditModal(room) {
    setForm({
      name: room.name || "",
      building: room.building || "",
      location: room.location || "",
      capacity: room.capacity ?? "",
      type: room.type || "Classroom",
      status: room.status || "Available",
      equipment: room.equipment || "",
    });

    setEditingId(room.id);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.building.trim() ||
      !form.location.trim() ||
      form.capacity === "" ||
      Number(form.capacity) < 1
    ) {
      alert("Please complete all required fields with valid information.");
      return;
    }

    setSaving(true);

    const roomData = {
      name: form.name.trim(),
      building: form.building.trim(),
      location: form.location.trim(),
      capacity: Number(form.capacity),
      type: form.type,
      status: form.status,
      equipment: form.equipment.trim(),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, "rooms", editingId), {
          ...roomData,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "rooms"), {
          ...roomData,
          createdAt: serverTimestamp(),
        });
      }

      closeModal();
      await loadRooms();
    } catch (err) {
      console.error("Error saving room:", err);
      alert("Unable to save the room. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(roomId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this room?"
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "rooms", roomId));
      await loadRooms();
    } catch (err) {
      console.error("Error deleting room:", err);
      alert("Unable to delete the room. Please try again.");
    }
  }

  return (
    <div className="room-management">
      <div className="room-header">
        <div>
          <p className="room-eyebrow">ADMINISTRATION</p>
          <h1>Room and Facilities Management</h1>
          <p>Manage campus rooms and facility information.</p>
        </div>

        <button className="add-room-btn" onClick={openAddModal}>
          + Add New Room
        </button>
      </div>

      {error && <p className="room-error">{error}</p>}

      <div className="room-statistics">
        <div className="room-stat-card">
          <div className="room-stat-icon">🏢</div>
          <div>
            <h2>{totalRooms}</h2>
            <p>Total Rooms</p>
          </div>
        </div>

        <div className="room-stat-card">
          <div className="room-stat-icon">✓</div>
          <div>
            <h2>{availableRooms}</h2>
            <p>Available</p>
          </div>
        </div>

        <div className="room-stat-card">
          <div className="room-stat-icon">🔧</div>
          <div>
            <h2>{maintenanceRooms}</h2>
            <p>Maintenance</p>
          </div>
        </div>

        <div className="room-stat-card">
          <div className="room-stat-icon">✕</div>
          <div>
            <h2>{unavailableRooms}</h2>
            <p>Unavailable</p>
          </div>
        </div>
      </div>

      <div className="room-list-section">
        <div className="room-list-heading">
          <div>
            <h2>Room Directory</h2>
            <p>View and manage all registered campus rooms.</p>
          </div>

          <div className="room-filters">
            <input
              className="room-search"
              type="text"
              placeholder="Search rooms..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <select
              className="room-status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        </div>

        <div className="room-table-wrapper">
          <table className="room-table">
            <thead>
              <tr>
                <th>Room Name</th>
                <th>Building / Location</th>
                <th>Capacity</th>
                <th>Room Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="room-empty">
                    Loading rooms...
                  </td>
                </tr>
              ) : filteredRooms.length === 0 ? (
                <tr>
                  <td colSpan="6" className="room-empty">
                    No rooms found.
                  </td>
                </tr>
              ) : (
                filteredRooms.map((room) => (
                  <tr key={room.id}>
                    <td>
                      <div className="room-name-cell">
                        <strong>{room.name}</strong>
                        <small>{room.building}</small>
                      </div>
                    </td>

                    <td>
                      <div className="room-location-cell">
                        <strong>{room.location}</strong>
                      </div>
                    </td>

                    <td>{room.capacity} persons</td>
                    <td>{room.type}</td>

                    <td>
                      <span
                        className={`room-status ${
                          room.status === "Available"
                            ? "room-available"
                            : room.status === "Maintenance"
                              ? "room-maintenance"
                              : "room-unavailable"
                        }`}
                      >
                        {room.status}
                      </span>
                    </td>

                    <td>
                      <div className="room-action-buttons">
                        <button
                          className="room-edit-btn"
                          onClick={() => openEditModal(room)}
                        >
                          Edit
                        </button>

                        <button
                          className="room-delete-btn"
                          onClick={() => handleDelete(room.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="room-modal-overlay">
          <div className="room-modal">
            <div className="room-modal-heading">
              <div>
                <p className="room-eyebrow">ROOM INFORMATION</p>
                <h2>{editingId ? "Edit Room" : "Add New Room"}</h2>
              </div>

              <button
                type="button"
                className="room-close-btn"
                onClick={closeModal}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="room-form-grid">
                <div className="room-form-group">
                  <label>Room Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Room 101"
                    required
                  />
                </div>

                <div className="room-form-group">
                  <label>Building *</label>
                  <input
                    name="building"
                    value={form.building}
                    onChange={handleChange}
                    placeholder="Enter building name"
                    required
                  />
                </div>

                <div className="room-form-group">
                  <label>Location *</label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. 2nd Floor"
                    required
                  />
                </div>

                <div className="room-form-group">
                  <label>Capacity *</label>
                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    min="1"
                    placeholder="Enter room capacity"
                    required
                  />
                </div>

                <div className="room-form-group">
                  <label>Room Type</label>
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                  >
                    <option>Classroom</option>
                    <option>Laboratory</option>
                    <option>Auditorium</option>
                    <option>Conference Room</option>
                    <option>Lecture Hall</option>
                    <option>Sports Facility</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="room-form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option>Available</option>
                    <option>Unavailable</option>
                    <option>Maintenance</option>
                  </select>
                </div>

                <div className="room-form-group full-width">
                  <label>Equipment and Facilities</label>
                  <textarea
                    name="equipment"
                    value={form.equipment}
                    onChange={handleChange}
                    placeholder="List available equipment and facilities..."
                    rows="3"
                  />
                </div>
              </div>

              <div className="room-form-actions">
                <button
                  type="button"
                  className="room-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="room-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default RoomManagement;
