
import { useCallback, useEffect, useState } from "react";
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
import { useAuth } from "../context/AuthContext";
import "./OrganizationManagement.css";

function OrganizationManagement() {
  const { role, userProfile } = useAuth();

  const [organizations, setOrganizations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingOrganization, setEditingOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isAdminOrProfessor =
    role === "admin" || role === "professor";

  const isOfficer = role === "organization_officer";

  const formInitialState = {
    name: "",
    acronym: "",
    category: "Academic",
    description: "",
    adviser: "",
    president: "",
    status: "Active",
  };

  const [formData, setFormData] = useState(formInitialState);

  const fetchOrganizations = useCallback(async () => {
    try {
      const snapshot = await getDocs(
        collection(db, "organizations")
      );

      let organizationList = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      if (isOfficer) {
        organizationList = organizationList.filter(
          (organization) =>
            organization.id === userProfile?.organizationId
        );
      }

      setOrganizations(organizationList);
    } catch (error) {
      console.error("Error loading organizations:", error);
      setError("Unable to load organizations. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [isOfficer, userProfile?.organizationId]);

  useEffect(() => {
  let isMounted = true;

  async function loadOrganizations() {
    try {
      const snapshot = await getDocs(
        collection(db, "organizations")
      );

      let organizationList = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      if (isOfficer) {
        organizationList = organizationList.filter(
          (organization) =>
            organization.id === userProfile?.organizationId
        );
      }

      if (isMounted) {
        setOrganizations(organizationList);
      }
    } catch (error) {
      console.error("Error loading organizations:", error);

      if (isMounted) {
        setError("Unable to load organizations. Please try again.");
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  }

  loadOrganizations();

  return () => {
    isMounted = false;
  };
}, [isOfficer, userProfile?.organizationId]);

  const filteredOrganizations = organizations.filter(
    (organization) => {
      const search = searchTerm.toLowerCase();

      return (
        (organization.name || "").toLowerCase().includes(search) ||
        (organization.acronym || "").toLowerCase().includes(search) ||
        (organization.category || "").toLowerCase().includes(search) ||
        (organization.adviser || "").toLowerCase().includes(search)
      );
    }
  );

  function openAddForm() {
    setEditingOrganization(null);
    setFormData(formInitialState);
    setError("");
    setShowForm(true);
  }

  function openEditForm(organization) {
    setEditingOrganization(organization);
    setFormData({
      name: organization.name || "",
      acronym: organization.acronym || "",
      category: organization.category || "Academic",
      description: organization.description || "",
      adviser: organization.adviser || "",
      president: organization.president || "",
      status:
        organization.status?.toLowerCase() === "inactive"
          ? "Inactive"
          : "Active",
    });
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingOrganization(null);
    setFormData(formInitialState);
    setError("");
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

    if (!isAdminOrProfessor && !isOfficer) {
      setError("You do not have permission to manage organizations.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editingOrganization) {
        if (
          isOfficer &&
          editingOrganization.id !== userProfile?.organizationId
        ) {
          throw new Error("You cannot edit this organization.");
        }

        await updateDoc(
          doc(db, "organizations", editingOrganization.id),
          {
            ...formData,
            updatedAt: serverTimestamp(),
          }
        );
      } else {
        if (!isAdminOrProfessor) {
          throw new Error(
            "Only administrators and professors can add organizations."
          );
        }

        await addDoc(collection(db, "organizations"), {
          ...formData,
          createdAt: serverTimestamp(),
        });
      }

      closeForm();
      await fetchOrganizations();
    } catch (error) {
      console.error("Error saving organization:", error);
      setError(error.message || "Unable to save organization.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(organizationId) {
    if (!isAdminOrProfessor) {
      setError("You do not have permission to delete organizations.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this organization?"
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteDoc(doc(db, "organizations", organizationId));
      await fetchOrganizations();
    } catch (error) {
      console.error("Error deleting organization:", error);
      setError("Unable to delete organization. Please try again.");
    }
  }

  const activeCount = organizations.filter(
    (organization) =>
      organization.status?.toLowerCase() === "active"
  ).length;

  const inactiveCount = organizations.filter(
    (organization) =>
      organization.status?.toLowerCase() === "inactive"
  ).length;

  return (
    <main className="organization-page">
      <section className="organization-heading">
        <div>
          <p className="organization-label">ADMINISTRATION</p>
          <h1>Organization Management</h1>
          <p>Manage campus organizations and their information.</p>
        </div>

        {isAdminOrProfessor && (
          <button
            className="add-organization-btn"
            onClick={openAddForm}
          >
            + Add Organization
          </button>
        )}
      </section>

      <section className="organization-stats">
        <div className="organization-stat-card">
          <span>🏢</span>
          <div>
            <h2>{organizations.length}</h2>
            <p>Total Organizations</p>
          </div>
        </div>

        <div className="organization-stat-card">
          <span>✅</span>
          <div>
            <h2>{activeCount}</h2>
            <p>Active Organizations</p>
          </div>
        </div>

        <div className="organization-stat-card">
          <span>⏸️</span>
          <div>
            <h2>{inactiveCount}</h2>
            <p>Inactive Organizations</p>
          </div>
        </div>
      </section>

      <section className="organization-list-section">
        <div className="organization-list-heading">
          <div>
            <h2>Registered Organizations</h2>
            <p>View and manage campus organization records.</p>
          </div>

          <input
            type="search"
            className="organization-search"
            placeholder="Search organizations..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        {error && <p role="alert">{error}</p>}

        <div className="organization-table-wrapper">
          <table className="organization-table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Category</th>
                <th>Adviser</th>
                <th>President</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="organization-empty">
                    Loading organizations...
                  </td>
                </tr>
              ) : filteredOrganizations.length > 0 ? (
                filteredOrganizations.map((organization) => {
                  const canEdit =
                    isAdminOrProfessor ||
                    (isOfficer &&
                      organization.id === userProfile?.organizationId);

                  return (
                    <tr key={organization.id}>
                      <td>
                        <div className="organization-name">
                          <strong>
                            {organization.name || "Unnamed Organization"}
                          </strong>
                          <small>{organization.acronym || ""}</small>
                        </div>
                      </td>

                      <td>{organization.category || "—"}</td>
                      <td>{organization.adviser || "—"}</td>
                      <td>{organization.president || "—"}</td>

                      <td>
                        <span
                          className={`organization-status ${
                            organization.status?.toLowerCase() === "active"
                              ? "status-active"
                              : "status-inactive"
                          }`}
                        >
                          {organization.status || "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="organization-actions">
                          {canEdit && (
                            <button
                              className="organization-edit-btn"
                              onClick={() => openEditForm(organization)}
                            >
                              Edit
                            </button>
                          )}

                          {isAdminOrProfessor && (
                            <button
                              className="organization-delete-btn"
                              onClick={() => handleDelete(organization.id)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="organization-empty">
                    No organizations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div
          className="organization-modal-overlay"
          onClick={closeForm}
        >
          <div
            className="organization-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="organization-modal-heading">
              <div>
                <p className="organization-label">ORGANIZATION DETAILS</p>
                <h2>
                  {editingOrganization
                    ? "Edit Organization"
                    : "Add Organization"}
                </h2>
              </div>

              <button
                className="organization-close-btn"
                onClick={closeForm}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="organization-form-grid">
                <div className="organization-form-group">
                  <label htmlFor="org-name">Organization Name</label>
                  <input
                    id="org-name"
                    type="text"
                    name="name"
                    placeholder="Enter organization name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="organization-form-group">
                  <label htmlFor="org-acronym">Acronym</label>
                  <input
                    id="org-acronym"
                    type="text"
                    name="acronym"
                    placeholder="Example: SSC"
                    value={formData.acronym}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="organization-form-group">
                  <label htmlFor="org-category">Category</label>
                  <select
                    id="org-category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option>Academic</option>
                    <option>Student Government</option>
                    <option>Arts and Culture</option>
                    <option>Sports</option>
                    <option>Community Service</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="organization-form-group">
                  <label htmlFor="org-adviser">Organization Adviser</label>
                  <input
                    id="org-adviser"
                    type="text"
                    name="adviser"
                    placeholder="Enter adviser name"
                    value={formData.adviser}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="organization-form-group">
                  <label htmlFor="org-president">Organization President</label>
                  <input
                    id="org-president"
                    type="text"
                    name="president"
                    placeholder="Enter president name"
                    value={formData.president}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="organization-form-group">
                  <label htmlFor="org-status">Organization Status</label>
                  <select
                    id="org-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>

                <div className="organization-form-group full-width">
                  <label htmlFor="org-description">Description</label>
                  <textarea
                    id="org-description"
                    name="description"
                    placeholder="Describe the organization..."
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    required
                  />
                </div>
              </div>

              {error && <p role="alert">{error}</p>}

              <div className="organization-form-actions">
                <button
                  type="button"
                  className="organization-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="organization-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingOrganization
                      ? "Save Changes"
                      : "Add Organization"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default OrganizationManagement;
