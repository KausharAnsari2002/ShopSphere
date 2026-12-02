
import { useEffect, useState } from "react";
import { adminFetch } from "../../utils/adminApi";
import "./AdminManagement.css";

const initialForm = {
    name: "",
    description: ""
};

function AdminCategories() {

    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await adminFetch("/categories");

            setCategories(data.categories || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const openAddForm = () => {
        setEditingId(null);
        setForm(initialForm);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const handleEdit = (category) => {
        setEditingId(category._id);

        setForm({
            name: category.name || "",
            description: category.description || ""
        });

        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (!form.name.trim()) {
                throw new Error("Category name is required.");
            }

            const endpoint = editingId
                ? `/categories/${editingId}`
                : "/categories";

            await adminFetch(endpoint, {
                method: editingId ? "PUT" : "POST",
                body: JSON.stringify({
                    name: form.name.trim(),
                    description: form.description.trim()
                })
            });

            setSuccess(
                editingId
                    ? "Category updated successfully."
                    : "Category added successfully."
            );

            setForm(initialForm);
            setEditingId(null);
            setShowForm(false);

            await fetchCategories();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {

        if (!window.confirm("Delete this category?")) return;

        try {
            setError("");
            setSuccess("");

            await adminFetch(`/categories/${id}`, {
                method: "DELETE"
            });

            setSuccess("Category deleted successfully.");

            await fetchCategories();

        } catch (err) {
            setError(err.message);
        }
    };

    const filteredCategories = categories.filter(category =>
        `${category.name} ${category.description || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="admin-management">

            <div className="admin-management-header">

                <div>
                    <h1>Categories</h1>
                    <p>Organize your ShopSphere products.</p>
                </div>

                <button
                    className="admin-primary-btn"
                    onClick={openAddForm}
                >
                    + Add Category
                </button>

            </div>

            {error && (
                <div className="admin-alert admin-alert-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="admin-alert admin-alert-success">
                    {success}
                </div>
            )}

            {showForm && (
                <div className="admin-form-card">

                    <h2>
                        {editingId ? "Edit Category" : "Add Category"}
                    </h2>

                    <form onSubmit={handleSubmit}>

                        <div className="admin-form-grid">

                            <div className="admin-form-group">
                                <label>Category Name</label>
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Description</label>
                                <input
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                />
                            </div>

                        </div>

                        <div className="admin-form-actions">

                            <button
                                className="admin-primary-btn"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Category"}
                            </button>

                            <button
                                type="button"
                                className="admin-secondary-btn"
                                onClick={() => setShowForm(false)}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </div>
            )}

            <div className="admin-toolbar">

                <h3>All Categories ({categories.length})</h3>

                <input
                    className="admin-search-input"
                    placeholder="Search categories..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

            </div>

            {loading ? (
                <div className="admin-loading">
                    Loading categories...
                </div>
            ) : (
                <div className="admin-table-container">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Category Name</th>
                                <th>Description</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredCategories.map(category => (

                                <tr key={category._id}>

                                    <td>{category.name}</td>

                                    <td>{category.description || "—"}</td>

                                    <td>
                                        <div className="admin-table-actions">

                                            <button
                                                className="admin-edit-btn"
                                                onClick={() => handleEdit(category)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="admin-danger-btn"
                                                onClick={() => handleDelete(category._id)}
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    </td>

                                </tr>

                            ))}

                            {filteredCategories.length === 0 && (
                                <tr>
                                    <td colSpan="3">
                                        <div className="admin-empty-state">
                                            No categories found.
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

export default AdminCategories;
