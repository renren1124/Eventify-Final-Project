
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import "./UserManagement.css";

function UserManagement() {
  const { currentUser, role } = useAuth();

  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "student",
  });

  const isAdminOrProfessor =
    role === "admin" || role === "professor";

  useEffect(() => {
    async function fetchUsers() {
      try {
        if (!currentUser || !isAdminOrProfessor) {
          setError("You do not have permission to view registered users.");
          return;
        }

        const usersCollection = collection(db, "users");
        const usersSnapshot = await getDocs(usersCollection);

        const usersList = usersSnapshot.docs.map((userDoc) => {
          const data = userDoc.data();

          return {
            id: userDoc.id,
            uid: data.uid || userDoc.id,
            name: data.fullName || "",
            email: data.email || "",
            role: data.role || "student",
          };
        });

        setUsers(usersList);
        setError("");
      } catch (err) {
        console.error("Error loading users:", err);
        setError(
          "Unable to load users. Please check your Firestore permissions."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, [currentUser, isAdminOrProfessor]);

  const filteredUsers = users.filter((user) => {
    const search = searchTerm.toLowerCase();

    return (
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      user.role.toLowerCase().includes(search)
    );
  });

  function getRoleLabel(userRole) {
    const roleLabels = {
      admin: "Administrator",
      professor: "Professor",
      organization_officer: "Organization Officer",
      student: "Student",
    };

    return roleLabels[userRole] || userRole;
  }

  function getRoleClass(userRole) {
    if (userRole === "admin" || userRole === "professor") {
      return "role-admin";
    }

    if (userRole === "organization_officer") {
      return "role-officer";
    }

    return "role-student";
  }

  function openAddForm() {
    window.alert(
      "Creating a new account requires Firebase Authentication and a secure backend. This feature will be connected separately."
    );
  }

  function openEditForm(user) {
    setEditingUser(user);

    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
    });

    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingUser(null);
  }

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!editingUser || !isAdminOrProfessor) {
      return;
    }

    try {
      setSaving(true);

      const userRef = doc(db, "users", editingUser.id);

      await updateDoc(userRef, {
        fullName: formData.name.trim(),
        role: formData.role,
      });

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === editingUser.id
            ? {
                ...user,
                name: formData.name.trim(),
                role: formData.role,
              }
            : user
        )
      );

      closeForm();
      window.alert("User information updated successfully.");
    } catch (err) {
      console.error("Error updating user:", err);
      window.alert(
        "Unable to update user. Please check your Firestore permissions."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    window.alert(
      "Deleting user accounts is currently disabled by your Firestore security rules. Account deletion requires a secure backend."
    );
  }

  if (!isAdminOrProfessor) {
    return (
      <main className="user-management-page">
        <section className="user-page-heading">
          <div>
            <p className="user-page-label">ADMINISTRATION</p>
            <h1>User Management</h1>
            <p>You do not have permission to access this page.</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="user-management-page">
      <section className="user-page-heading">
        <div>
          <p className="user-page-label">ADMINISTRATION</p>
          <h1>User Management</h1>
          <p>Manage accounts and assign roles to campus users.</p>
        </div>

        <button className="add-user-btn" onClick={openAddForm}>
          + Add New User
        </button>
      </section>

      <section className="user-summary">
        <div className="user-summary-card">
          <span className="summary-icon">👥</span>
          <div>
            <h2>{users.length}</h2>
            <p>Total Users</p>
          </div>
        </div>

        <div className="user-summary-card">
          <span className="summary-icon">🛡️</span>
          <div>
            <h2>
              {users.filter((user) => user.role === "admin").length}
            </h2>
            <p>Administrators</p>
          </div>
        </div>

        <div className="user-summary-card">
          <span className="summary-icon">🎓</span>
          <div>
            <h2>
              {users.filter((user) => user.role === "student").length}
            </h2>
            <p>Students</p>
          </div>
        </div>
      </section>

      <section className="users-table-section">
        <div className="users-table-heading">
          <div>
            <h2>Registered Users</h2>
            <p>View and manage all user accounts.</p>
          </div>

          <input
            type="search"
            className="user-search"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="no-users">
                    Loading registered users...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="4" className="no-users">
                    {error}
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="user-name-cell">{user.name}</td>

                    <td>{user.email}</td>

                    <td>
                      <span
                        className={`user-role ${getRoleClass(user.role)}`}
                      >
                        {getRoleLabel(user.role)}
                      </span>
                    </td>

                    <td>
                      <div className="user-action-buttons">
                        <button
                          className="edit-user-btn"
                          onClick={() => openEditForm(user)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-user-btn"
                          onClick={handleDelete}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="no-users">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="user-modal-overlay" onClick={closeForm}>
          <div
            className="user-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="user-modal-heading">
              <div>
                <p className="user-page-label">USER ACCOUNT</p>
                <h2>Edit User</h2>
              </div>

              <button
                className="close-user-modal"
                onClick={closeForm}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="user-form-group">
                <label htmlFor="user-name">Full Name</label>
                <input
                  id="user-name"
                  type="text"
                  name="name"
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="user-form-group">
                <label htmlFor="user-email">Email Address</label>
                <input
                  id="user-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                />
              </div>

              <div className="user-form-group">
                <label htmlFor="user-role">User Role</label>
                <select
                  id="user-role"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                >
                  <option value="admin">Administrator</option>
                  <option value="professor">Professor</option>
                  <option value="organization_officer">
                    Organization Officer
                  </option>
                  <option value="student">Student</option>
                </select>
              </div>

              <div className="user-form-actions">
                <button
                  type="button"
                  className="cancel-user-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-user-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default UserManagement;
