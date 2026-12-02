
import { useEffect, useState } from "react";
import { adminFetch } from "../../utils/adminApi";
import "./AdminManagement.css";

function AdminUsers() {

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    // Fetch All Users
    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await adminFetch("/users");

            if (!data || !Array.isArray(data.users)) {
                throw new Error("Invalid users response from server");
            }

            setUsers(data.users);

        } catch (err) {
            setError(err.message || "Failed to fetch users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Change User Role
    const changeRole = async (user, role) => {

        if (user.role === role) return;

        if (!window.confirm(`Change ${user.fullName}'s role to ${role}?`)) {
            return;
        }

        try {
            setUpdatingId(user._id);
            setError("");
            setSuccess("");

            const data = await adminFetch(`/users/${user._id}/role`, {
                method: "PATCH",
                body: JSON.stringify({ role })
            });

            setSuccess(data.message || "User role updated successfully.");

            await fetchUsers();

        } catch (err) {
            setError(err.message || "Failed to update user role");
        } finally {
            setUpdatingId(null);
        }
    };

    // Delete User
    const deleteUser = async (user) => {

        if (user.role === "admin") {
            setError("Admin accounts cannot be deleted.");
            return;
        }

        if (!window.confirm(`Delete user ${user.fullName}?`)) {
            return;
        }

        try {
            setUpdatingId(user._id);
            setError("");
            setSuccess("");

            const data = await adminFetch(`/users/${user._id}`, {
                method: "DELETE"
            });

            setSuccess(data.message || "User deleted successfully.");

            await fetchUsers();

        } catch (err) {
            setError(err.message || "Failed to delete user");
        } finally {
            setUpdatingId(null);
        }
    };

    // Block / Unblock User
    const toggleBlock = async (user) => {

        const newBlockedStatus = !user.isBlocked;

        const action = newBlockedStatus ? "Block" : "Unblock";

        if (!window.confirm(`${action} ${user.fullName}?`)) {
            return;
        }

        try {
            setUpdatingId(user._id);
            setError("");
            setSuccess("");

            const data = await adminFetch(`/users/${user._id}/block`, {
                method: "PATCH",
                body: JSON.stringify({
                    isBlocked: newBlockedStatus
                })
            });

            // Update user immediately in frontend
            setUsers(prevUsers =>
                prevUsers.map(item =>
                    item._id === user._id
                        ? {
                            ...item,
                            isBlocked: newBlockedStatus
                        }
                        : item
                )
            );

            setSuccess(
                data.message ||
                (newBlockedStatus
                    ? "User blocked successfully."
                    : "User unblocked successfully.")
            );

        } catch (err) {
            setError(err.message || "Failed to update user status");
        } finally {
            setUpdatingId(null);
        }
    };

    // Search Users
    const filteredUsers = users.filter(user =>
        `${user.fullName} ${user.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="admin-management">

            {/* Header */}
            <div className="admin-management-header">
                <div>
                    <h1>Users</h1>
                    <p>Manage registered customers and their access.</p>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="admin-alert admin-alert-error">
                    {error}
                </div>
            )}

            {/* Success Message */}
            {success && (
                <div className="admin-alert admin-alert-success">
                    {success}
                </div>
            )}

            {/* Toolbar */}
            <div className="admin-toolbar">

                <h3>All Users ({filteredUsers.length})</h3>

                <input
                    className="admin-search-input"
                    type="text"
                    placeholder="Search name or email..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

            </div>

            {/* Loading */}
            {loading ? (

                <div className="admin-loading">
                    Loading users...
                </div>

            ) : (

                <div className="admin-table-container">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Joined</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredUsers.map(user => (

                                <tr key={user._id}>

                                    <td>{user.fullName}</td>

                                    <td>{user.email}</td>

                                    {/* Role */}
                                    <td>
                                        <span className={`admin-status ${
                                            user.role === "admin"
                                                ? "admin-status-pending"
                                                : "admin-status-active"
                                        }`}>
                                            {user.role}
                                        </span>
                                    </td>

                                    {/* Account Status */}
                                    <td>
                                        <span className={`admin-status ${
                                            user.isBlocked
                                                ? "admin-status-inactive"
                                                : "admin-status-active"
                                        }`}>
                                            {user.isBlocked
                                                ? "Blocked"
                                                : "Active"}
                                        </span>
                                    </td>

                                    {/* Joined Date */}
                                    <td>
                                        {user.createdAt
                                            ? new Date(
                                                user.createdAt
                                            ).toLocaleDateString()
                                            : "—"}
                                    </td>

                                    {/* Actions */}
                                    <td>

                                        <div className="admin-table-actions">

                                            {/* Change Role */}
                                            <select
                                                value={user.role}
                                                disabled={
                                                    updatingId === user._id
                                                }
                                                onChange={e =>
                                                    changeRole(
                                                        user,
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="user">
                                                    User
                                                </option>

                                                <option value="admin">
                                                    Admin
                                                </option>
                                            </select>

                                            {/* Block / Unblock */}
                                            <button
                                                className="admin-secondary-btn"
                                                onClick={() =>
                                                    toggleBlock(user)
                                                }
                                                disabled={
                                                    updatingId === user._id ||
                                                    user.role === "admin"
                                                }
                                            >
                                                {updatingId === user._id
                                                    ? "Processing..."
                                                    : user.isBlocked
                                                        ? "Unblock"
                                                        : "Block"}
                                            </button>

                                            {/* Delete */}
                                            <button
                                                className="admin-danger-btn"
                                                onClick={() =>
                                                    deleteUser(user)
                                                }
                                                disabled={
                                                    updatingId === user._id ||
                                                    user.role === "admin"
                                                }
                                            >
                                                Delete
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                            {/* No Users */}
                            {filteredUsers.length === 0 && (

                                <tr>
                                    <td colSpan="6">
                                        <div className="admin-empty-state">
                                            {search
                                                ? "No matching users found."
                                                : "No users found."}
                                        </div>
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default AdminUsers;
