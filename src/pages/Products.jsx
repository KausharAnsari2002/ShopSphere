
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Products.css";

function Products() {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("default");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [quantities, setQuantities] = useState({});
    const [cartLoading, setCartLoading] = useState({});

    const navigate = useNavigate();

    // Get correct image URL
    const getImageUrl = (image) => {

        if (!image || typeof image !== "string") {
            return "";
        }

        const trimmedImage = image.trim();

        if (
            trimmedImage.startsWith("https://") ||
            trimmedImage.startsWith("http://")
        ) {
            return trimmedImage;
        }

        return `https://shopsphere-bd-gamma.vercel.app/app/images/${trimmedImage.replace(/^\/+/, "")}`;
    };

    // Fetch all products
    useEffect(() => {

        const fetchProducts = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await fetch(
                   https://shopsphere-bd-gamma.vercel.app/app/api/products"
                );

                if (!response.ok) {
                    throw new Error(
                        `Failed to fetch products. Status: ${response.status}`
                    );
                }

                const data = await response.json();


                
                if (Array.isArray(data.products)) {
                    setProducts(data.products);
                } else if (Array.isArray(data)) {
                    setProducts(data);
                } else {
                    setProducts([]);
                }

            } catch (error) {

                console.error("Error fetching products:", error);
                setError(error.message || "Unable to load products.");

            } finally {

                setLoading(false);

            }

        };

        fetchProducts();

    }, []);

    // Get unique categories
    const categories = [
        ...new Set(
            products
                .map((product) => {

                    if (typeof product.category === "string") {
                        return product.category.trim();
                    }

                    if (product.category && product.category.name) {
                        return product.category.name.trim();
                    }

                    return "";

                })
                .filter(Boolean)
        )
    ];

    // Search and category filtering
    const filteredProducts = products.filter((product) => {

        const name = product.name || "";
        const description = product.description || "";

        const category =
            typeof product.category === "string"
                ? product.category
                : product.category?.name || "";

        const searchText = search.trim().toLowerCase();

        const matchesSearch =
            name.toLowerCase().includes(searchText) ||
            description.toLowerCase().includes(searchText) ||
            category.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            category.toLowerCase() === selectedCategory.toLowerCase();

        return matchesSearch && matchesCategory;

    });

    // Sort products
    const sortedProducts = [...filteredProducts].sort((a, b) => {

        switch (sortBy) {

            case "low":
                return Number(a.price) - Number(b.price);

            case "high":
                return Number(b.price) - Number(a.price);

            case "az":
                return (a.name || "").localeCompare(b.name || "");

            case "za":
                return (b.name || "").localeCompare(a.name || "");

            case "newest":
                return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);

            default:
                return 0;

        }

    });

    // Increase quantity
    const increaseQuantity = (e, product) => {

        e.stopPropagation();

        setQuantities((prev) => {

            const currentQuantity = prev[product._id] || 1;

            if (currentQuantity < Number(product.stock)) {
                return {
                    ...prev,
                    [product._id]: currentQuantity + 1
                };
            }

            return prev;

        });

    };

    // Decrease quantity
    const decreaseQuantity = (e, product) => {

        e.stopPropagation();

        setQuantities((prev) => {

            const currentQuantity = prev[product._id] || 1;

            return {
                ...prev,
                [product._id]: Math.max(1, currentQuantity - 1)
            };

        });

    };

    // Add to Cart
    const handleAddToCart = async (e, product) => {

        e.stopPropagation();

        try {

            const token = localStorage.getItem("token");

            if (!token) {
                alert("Please login first!");
                navigate("/login");
                return;
            }

            const quantity = quantities[product._id] || 1;

            if (Number(product.stock) < quantity || quantity < 1) {
                alert("Insufficient stock!");
                return;
            }

            setCartLoading((prev) => ({
                ...prev,
                [product._id]: true
            }));

            const response = await fetch(
                https://shopsphere-bd-gamma.vercel.app/app/api/cart/add",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        productId: product._id,
                        quantity
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to add product to cart");
            }

            alert("Product added to cart successfully!");

            setQuantities((prev) => ({
                ...prev,
                [product._id]: 1
            }));

        } catch (error) {

            console.error("Add to cart error:", error);
            alert(error.message);

        } finally {

            setCartLoading((prev) => ({
                ...prev,
                [product._id]: false
            }));

        }

    };

    return (

        <div className="products-page">

            <h1>Our Products</h1>

            {/* Search, Category and Sorting */}
            <div className="products-toolbar">

                <input
                    type="text"
                    placeholder="Search products..."
                    className="product-search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    className="product-category"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                >
                    <option value="all">All Categories</option>

                    {categories.map((category) => (
                        <option key={category} value={category}>
                            {category}
                        </option>
                    ))}

                </select>

                <select
                    className="product-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                >
                    <option value="default">Default Sorting</option>
                    <option value="low">Price: Low to High</option>
                    <option value="high">Price: High to Low</option>
                    <option value="az">Name: A to Z</option>
                    <option value="za">Name: Z to A</option>
                    <option value="newest">Newest First</option>
                </select>

            </div>

            {/* Loading */}
            {loading ? (

                <p>Loading products...</p>

            ) : error ? (

                <p>{error}</p>

            ) : products.length === 0 ? (

                <p>No products available.</p>

            ) : sortedProducts.length === 0 ? (

                <p>No matching products found.</p>

            ) : (

                <div className="products-container">

                    {sortedProducts.map((product) => {

                        const imageUrl = getImageUrl(product.image);
                        const stock = Number(product.stock) || 0;
                        const quantity = quantities[product._id] || 1;

                        const category =
                            typeof product.category === "string"
                                ? product.category
                                : product.category?.name || "Uncategorized";

                        return (

                            <div
                                key={product._id}
                                className="product-card"
                                onClick={() =>
                                    navigate(`/products/${product._id}`)
                                }
                            >

                                {imageUrl ? (

                                    <img
                                        src={imageUrl}
                                        alt={product.name || "Product"}
                                        className="product-image"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />

                                ) : (

                                    <div className="product-image-placeholder">
                                        Image not available
                                    </div>

                                )}

                                <h3>{product.name}</h3>

                                <p>{product.description}</p>

                                <p>Category: {category}</p>

                                <p className="product-price">
                                    Price: ₹{product.price}
                                </p>

                                <p>Stock: {stock}</p>

                                {/* Quantity */}
                                <div
                                    className="product-quantity"
                                    onClick={(e) => e.stopPropagation()}
                                >

                                    <button
                                        type="button"
                                        onClick={(e) =>
                                            decreaseQuantity(e, product)
                                        }
                                        disabled={quantity <= 1}
                                    >
                                        −
                                    </button>

                                    <span>{quantity}</span>

                                    <button
                                        type="button"
                                        onClick={(e) =>
                                            increaseQuantity(e, product)
                                        }
                                        disabled={quantity >= stock}
                                    >
                                        +
                                    </button>

                                </div>

                                {/* Add to Cart */}
                                <button
                                    type="button"
                                    className="add-to-cart-btn"
                                    onClick={(e) =>
                                        handleAddToCart(e, product)
                                    }
                                    disabled={
                                        stock <= 0 ||
                                        cartLoading[product._id]
                                    }
                                >
                                    {cartLoading[product._id]
                                        ? "Adding..."
                                        : stock <= 0
                                            ? "Out of Stock"
                                            : "Add to Cart"}
                                </button>

                                {/* View Details */}
                                <button
                                    type="button"
                                    className="view-details-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/products/${product._id}`);
                                    }}
                                >
                                    View Details
                                </button>

                            </div>

                        );

                    })}

                </div>

            )}

        </div>

    );

}

export default Products;
