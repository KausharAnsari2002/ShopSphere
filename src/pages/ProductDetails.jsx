
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./ProductDetails.css";

function ProductDetails() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [addingToCart, setAddingToCart] = useState(false);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {

        fetch(`https://shopsphere-backend-tzq1.vercel.app/api/products/${id}`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Product not found");
                }
                return res.json();
            })
            .then((data) => {
                setProduct(data.product);
                setLoading(false);
            })
            .catch((error) => {
                console.log(error);
                setError("Unable to load product details.");
                setLoading(false);
            });

    }, [id]);

    // Add Product to Cart
    const handleAddToCart = async () => {

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login first!");
            navigate("/login");
            return;
        }

        try {
            setAddingToCart(true);

            const response = await fetch(
                "https://shopsphere-backend-tzq1.vercel.app/api/cart/add",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        productId: id,
                        quantity: quantity
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to add product");
            }

            alert("Product added to cart successfully!");

        } catch (error) {
            console.error("Add to Cart Error:", error);
            alert(error.message);
        } finally {
            setAddingToCart(false);
        }
    };

    if (loading) return <p>Loading product...</p>;

    if (error) return <p>{error}</p>;

    return (
        <div className="product-details">

            <img
                src={`https://shopsphere-backend-tzq1.vercel.app/images/${product.image}`}
                alt={product.name}
                className="product-image"
            />

            <h1>{product.name}</h1>

            <p>{product.description}</p>

            <h2>Price: ₹{product.price}</h2>

            <p>Category: {product.category}</p>

            <p>Stock: {product.stock}</p>

            {/* Quantity Selection */}
            <div className="quantity-selector">

                <button
                    onClick={() => setQuantity(quantity - 1)}
                    disabled={quantity <= 1}
                >
                    −
                </button>

                <span>{quantity}</span>

                <button
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={quantity >= product.stock}
                >
                    +
                </button>

            </div>

            <button
                onClick={handleAddToCart}
                disabled={addingToCart || product.stock < 1}
            >
                {addingToCart
                    ? "Adding..."
                    : product.stock < 1
                        ? "Out of Stock"
                        : "Add to Cart"}
            </button>

        </div>
    );
}

export default ProductDetails;
