
import { useEffect, useState } from "react";
import { adminFetch, formatCurrency } from "../../utils/adminApi";
import "./AdminManagement.css";

const initialForm = {
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: ""
};

function AdminProducts() {

    const [products, setProducts] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Get correct image URL
    const getImageUrl = (image) => {

        if (!image || typeof image !== "string") {
            return "";
        }

        const imageUrl = image.trim();

        // External image URL (Amazon, etc.)
        if (
            imageUrl.startsWith("https://") ||
            imageUrl.startsWith("http://")
        ) {
            return imageUrl;
        }

        // Locally uploaded image
        return `https://shopsphere-bd-gamma.vercel.app/app/images/${imageUrl.replace(/^\/+/, "")}`;
    };

    // Fetch products
    const fetchProducts = async () => {

        try {

            setLoading(true);
            setError("");

            const data = await adminFetch("/products");

            setProducts(data.products || []);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Handle form changes
    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

    };

    // Open add product form
    const openAddForm = () => {

        setEditingId(null);
        setForm(initialForm);
        setShowForm(true);
        setError("");
        setSuccess("");

    };

    // Edit product
    const handleEdit = (product) => {

        setEditingId(product._id);

        setForm({
            name: product.name || "",
            description: product.description || "",
            price: product.price ?? "",
            category: product.category || "",
            image: product.image || "",
            stock: product.stock ?? ""
        });

        setShowForm(true);
        setError("");
        setSuccess("");

    };

    // Add or update product
    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                ...form,
                name: form.name.trim(),
                description: form.description.trim(),
                category: form.category.trim(),
                image: form.image.trim(),
                price: Number(form.price),
                stock: Number(form.stock)
            };

            // Validate product details
            if (
                !payload.name ||
                !payload.description ||
                !payload.category ||
                !Number.isFinite(payload.price) ||
                payload.price < 0 ||
                !Number.isInteger(payload.stock) ||
                payload.stock < 0
            ) {
                throw new Error("Please enter valid product details.");
            }

            // Validate image URL if provided
            if (payload.image) {

                try {

                    const imageUrl = new URL(payload.image);

                    if (
                        imageUrl.protocol !== "http:" &&
                        imageUrl.protocol !== "https:"
                    ) {
                        throw new Error();
                    }

                } catch {

                    throw new Error("Please enter a valid image URL.");

                }

            }

            const endpoint = editingId
                ? `/products/${editingId}`
                : "/products";

            await adminFetch(endpoint, {
                method: editingId ? "PUT" : "POST",
                body: JSON.stringify(payload)
            });

            setSuccess(
                editingId
                    ? "Product updated successfully."
                    : "Product added successfully."
            );

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);

            await fetchProducts();

        } catch (err) {

            setError(err.message);

        } finally {

            setSaving(false);

        }

    };

    // Delete product
    const handleDelete = async (id) => {

        if (!window.confirm("Are you sure you want to delete this product?")) {
            return;
        }

        try {

            setError("");
            setSuccess("");

            await adminFetch(`/products/${id}`, {
                method: "DELETE"
            });

            setSuccess("Product deleted successfully.");

            await fetchProducts();

        } catch (err) {

            setError(err.message);

        }

    };

    // Search products
    const filteredProducts = products.filter(product =>

        `${product.name || ""} ${product.category || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())

    );

    return (

        <div className="admin-management">

            {/* Header */}
            <div className="admin-management-header">

                <div>
                    <h1>Products</h1>
                    <p>Manage your store inventory and products.</p>
                </div>

                <button
                    className="admin-primary-btn"
                    onClick={openAddForm}
                >
                    + Add Product
                </button>

            </div>

            {/* Error */}
            {error && (
                <div className="admin-alert admin-alert-error">
                    {error}
                </div>
            )}

            {/* Success */}
            {success && (
                <div className="admin-alert admin-alert-success">
                    {success}
                </div>
            )}

            {/* Add / Edit Form */}
            {showForm && (

                <div className="admin-form-card">

                    <h2>
                        {editingId ? "Edit Product" : "Add New Product"}
                    </h2>

                    <form onSubmit={handleSubmit}>

                        <div className="admin-form-grid">

                            {/* Product Name */}
                            <div className="admin-form-group">

                                <label>Product Name</label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Category */}
                            <div className="admin-form-group">

                                <label>Category</label>

                                <input
                                    type="text"
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Price */}
                            <div className="admin-form-group">

                                <label>Price (₹)</label>

                                <input
                                    type="number"
                                    name="price"
                                    min="0"
                                    step="0.01"
                                    value={form.price}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Stock */}
                            <div className="admin-form-group">

                                <label>Stock</label>

                                <input
                                    type="number"
                                    name="stock"
                                    min="0"
                                    step="1"
                                    value={form.stock}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Image URL */}
                            <div className="admin-form-group full-width">

                                <label>Image URL</label>

                                <input
                                    type="url"
                                    name="image"
                                    value={form.image}
                                    onChange={handleChange}
                                    placeholder="https://example.com/image.jpg"
                                />

                                {/* Image Preview */}
                                {form.image && (

                                    <div style={{ marginTop: "12px" }}>

                                        <p>Image Preview:</p>

                                        <img
                                            src={getImageUrl(form.image)}
                                            alt="Product Preview"
                                            style={{
                                                width: "120px",
                                                height: "120px",
                                                objectFit: "contain",
                                                border: "1px solid #ddd",
                                                borderRadius: "8px"
                                            }}
                                            onError={(e) => {
                                                e.currentTarget.style.display = "none";
                                            }}
                                        />

                                    </div>

                                )}

                            </div>

                            {/* Description */}
                            <div className="admin-form-group full-width">

                                <label>Description</label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                        </div>

                        {/* Form Actions */}
                        <div className="admin-form-actions">

                            <button
                                type="submit"
                                className="admin-primary-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Product"
                                        : "Add Product"}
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

            {/* Product Toolbar */}
            <div className="admin-toolbar">

                <h3>All Products ({products.length})</h3>

                <input
                    className="admin-search-input"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

            </div>

            {/* Products Table */}
            {loading ? (

                <div className="admin-loading">
                    Loading products...
                </div>

            ) : (

                <div className="admin-table-container">

                    <table className="admin-table">

                        <thead>

                            <tr>
                                <th>Image</th>
                                <th>Name</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Actions</th>
                            </tr>

                        </thead>

                        <tbody>

                            {filteredProducts.map(product => (

                                <tr key={product._id}>

                                    {/* Product Image */}
                                    <td>

                                        {product.image ? (

                                            <img
                                                src={getImageUrl(product.image)}
                                                alt={product.name}
                                                className="admin-product-image"
                                                onError={(e) => {
                                                    console.error(
                                                        "Admin image failed:",
                                                        getImageUrl(product.image)
                                                    );

                                                    e.currentTarget.style.display = "none";
                                                }}
                                            />

                                        ) : (

                                            "—"

                                        )}

                                    </td>

                                    <td>{product.name}</td>

                                    <td>{product.category}</td>

                                    <td>
                                        {formatCurrency(product.price)}
                                    </td>

                                    <td>{product.stock}</td>

                                    {/* Actions */}
                                    <td>

                                        <div className="admin-table-actions">

                                            <button
                                                className="admin-edit-btn"
                                                onClick={() => handleEdit(product)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="admin-danger-btn"
                                                onClick={() => handleDelete(product._id)}
                                            >
                                                Delete
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                            {filteredProducts.length === 0 && (

                                <tr>
                                    <td colSpan="6">
                                        <div className="admin-empty-state">
                                            No products found.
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

export default AdminProducts;
