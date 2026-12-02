
import { useEffect, useState } from "react";
import { adminFetch } from "../../utils/adminApi";
import "./UserManagement.css";

function UserManagement() {

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    // Fetch registered customers
    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await adminFetch("/users");

            // Display customers only, not admin accounts
            setUsers(
                (data.users || []).filter(
                    user => user.role !== "admin"
                )
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Block / Unblock customer
    const toggleStatus = async (user) => {

        const newStatus = user.status === "blocked"
            ? "active"
            : "blocked";

        if (!window.confirm(
            `${newStatus === "blocked" ? "Block" : "Unblock"} ${user.fullName}?`
        )) {
            return;
        }

        try {
            setUpdatingId(user._id);
            setError("");
            setSuccess("");

            await adminFetch(`/users/${user._id}/status`, {
                method: "PATCH",
                body: JSON.stringify({
                    status: newStatus
                })
            });

            setSuccess(
                newStatus === "blocked"
                    ? "Customer blocked successfully."
                    : "Customer unblocked successfully."
            );

            await fetchUsers();

        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    // Delete customer
    const deleteUser = async (user) => {

        if (!window.confirm(
            `Are you sure you want to delete ${user.fullName}?`
        )) {
            return;
        }

        try {
            setUpdatingId(user._id);
            setError("");
            setSuccess("");

            await adminFetch(`/users/${user._id}`, {
                method: "DELETE"
            });

            setSuccess("Customer deleted successfully.");

            if (selectedUser?._id === user._id) {
                setSelectedUser(null);
            }

            await fetchUsers();

        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    // Search customers
    const filteredUsers = users.filter(user =>
        `${user.fullName || ""} ${user.email || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="user-management">

            {/* Header */}
            <div className="user-management-header">
                <div>
                    <h1>User Management</h1>
                    <p>Manage your registered ShopSphere customers.</p>
                </div>
            </div>

            {/* Alerts */}
            {error && (
                <div className="um-alert um-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="um-alert um-success">
                    {success}
                </div>
            )}

            {/* Statistics */}
            <div className="um-stats-grid">

                <div className="um-stat-card">
                    <span>Total Customers</span>
                    <h2>{users.length}</h2>
                </div>

                <div className="um-stat-card">
                    <span>Active Customers</span>
                    <h2>
                        {users.filter(
                            user => user.status !== "blocked"
                        ).length}
                    </h2>
                </div>

                <div className="um-stat-card">
                    <span>Blocked Customers</span>
                    <h2>
                        {users.filter(
                            user => user.status === "blocked"
                        ).length}
                    </h2>
                </div>

            </div>

            {/* Toolbar */}
            <div className="um-toolbar">

                <h3>All Customers ({filteredUsers.length})</h3>

                <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

            </div>

            {/* Customer Table */}
            {loading ? (
                <div className="um-loading">
                    Loading customers...
                </div>
            ) : (
                <div className="um-table-container">

                    <table className="um-table">

                        <thead>
                            <tr>
                                <th>Customer ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Joined</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredUsers.map(user => (

                                <tr key={user._id}>

                                    <td className="um-id">
                                        {user._id.slice(-8)}
                                    </td>

                                    <td>{user.fullName || "—"}</td>

                                    <td>{user.email || "—"}</td>

                                    <td>
                                        {user.createdAt
                                            ? new Date(
                                                user.createdAt
                                            ).toLocaleDateString()
                                            : "—"}
                                    </td>

                                    <td>
                                        <span className={`um-status ${
                                            user.status === "blocked"
                                                ? "um-blocked"
                                                : "um-active"
                                        }`}>
                                            {user.status === "blocked"
                                                ? "Blocked"
                                                : "Active"}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="um-actions">

                                            <button
                                                className="um-view-btn"
                                                onClick={() => setSelectedUser(user)}
                                            >
                                                View
                                            </button>

                                            <button
                                                className={
                                                    user.status === "blocked"
                                                        ? "um-unblock-btn"
                                                        : "um-block-btn"
                                                }
                                                disabled={updatingId === user._id}
                                                onClick={() => toggleStatus(user)}
                                            >
                                                {updatingId === user._id
                                                    ? "Please wait..."
                                                    : user.status === "blocked"
                                                        ? "Unblock"
                                                        : "Block"}
                                            </button>

                                            <button
                                                className="um-delete-btn"
                                                disabled={updatingId === user._id}
                                                onClick={() => deleteUser(user)}
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    </td>

                                </tr>

                            ))}

                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td colSpan="6">
                                        <div className="um-empty">
                                            No customers found.
                                        </div>
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>

                </div>
            )}

            {/* Customer Details Modal */}
            {selectedUser && (
                <div className="um-modal-overlay">

                    <div className="um-modal">

                        <div className="um-modal-header">
                            <h2>Customer Details</h2>

                            <button
                                onClick={() => setSelectedUser(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="um-details">

                            <p>
                                <strong>Customer ID:</strong>
                                {selectedUser._id}
                            </p>

                            <p>
                                <strong>Name:</strong>
                                {selectedUser.fullName || "—"}
                            </p>

                            <p>
                                <strong>Email:</strong>
                                {selectedUser.email || "—"}
                            </p>

                            <p>
                                <strong>Role:</strong>
                                {selectedUser.role}
                            </p>

                            <p>
                                <strong>Joined:</strong>
                                {selectedUser.createdAt
                                    ? new Date(
                                        selectedUser.createdAt
                                    ).toLocaleString()
                                    : "—"}
                            </p>

                            <p>
                                <strong>Status:</strong>
                                {selectedUser.status || "active"}
                            </p>

                        </div>

                        <button
                            className="um-close-btn"
                            onClick={() => setSelectedUser(null)}
                        >
                            Close
                        </button>

                    </div>

                </div>
            )}

        </div>
    );
}

export default UserManagement;
