
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Cart.css";

function Cart() {

    const navigate = useNavigate();

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    // Get Cart
    const fetchCart = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                "https://shopsphere-backend-tzq1.vercel.app/api/cart",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch cart");
            }

            setCart(data.cart);
            setError("");

        } catch (error) {
            console.error("Cart Error:", error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    // Update Quantity
    const updateQuantity = async (productId, quantity) => {
        try {
            const response = await fetch(
                `https://shopsphere-backend-tzq1.vercel.app/api/cart/${productId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ quantity })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update quantity");
            }

            await fetchCart();

        } catch (error) {
            alert(error.message);
        }
    };

    // Remove Product
    const removeProduct = async (productId) => {
        try {
            const response = await fetch(
                `https://shopsphere-backend-tzq1.vercel.app/api/cart/${productId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to remove product");
            }

            alert("Product removed successfully!");

            await fetchCart();

        } catch (error) {
            alert(error.message);
        }
    };

    // Clear Cart
    const clearCart = async () => {

        const confirmClear = window.confirm(
            "Are you sure you want to clear your cart?"
        );

        if (!confirmClear) return;

        try {
            const response = await fetch(
                "https://shopsphere-backend-tzq1.vercel.app/api/cart/clear",
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to clear cart");
            }

            alert("Cart cleared successfully!");

            await fetchCart();

        } catch (error) {
            alert(error.message);
        }
    };

    // Loading
    if (loading) {
        return <h2 className="cart-message">Loading Cart...</h2>;
    }

    // Error
    if (error) {
        return <h2 className="cart-message">{error}</h2>;
    }

    // Empty Cart
    if (!cart || !cart.items || cart.items.length === 0) {
        return (
            <div className="cart-empty">
                <h2>Your Cart is Empty</h2>
                <p>Add some products to your cart!</p>
            </div>
        );
    }

    // Calculate Total
    const totalPrice = cart.items.reduce((total, item) => {
        return total + item.product.price * item.quantity;
    }, 0);

    return (
        <div className="cart-container">

            <h1>My Shopping Cart</h1>

            <div className="cart-items">

                {cart.items.map((item) => (

                    <div className="cart-item" key={item.product._id}>

                        <img
                            src={`https://shopsphere-backend-tzq1.vercel.app/images/${item.product.image}`}
                            alt={item.product.name}
                        />

                        <div className="cart-item-details">

                            <h3>{item.product.name}</h3>

                            <p className="cart-price">
                                Price: ₹{item.product.price}
                            </p>

                            <div className="quantity-controls">

                                <button
                                    className="quantity-btn"
                                    disabled={item.quantity <= 1}
                                    onClick={() =>
                                        updateQuantity(
                                            item.product._id,
                                            item.quantity - 1
                                        )
                                    }
                                >
                                    -
                                </button>

                                <span>{item.quantity}</span>

                                <button
                                    className="quantity-btn"
                                    onClick={() =>
                                        updateQuantity(
                                            item.product._id,
                                            item.quantity + 1
                                        )
                                    }
                                >
                                    +
                                </button>

                            </div>

                            <p className="cart-subtotal">
                                Subtotal: ₹
                                {item.product.price * item.quantity}
                            </p>

                            <button
                                className="remove-btn"
                                onClick={() =>
                                    removeProduct(item.product._id)
                                }
                            >
                                Remove
                            </button>

                        </div>

                    </div>

                ))}

            </div>

            {/* Cart Total and Actions */}
            <div className="cart-total">

                <h2>Total: ₹{totalPrice}</h2>

                <div className="cart-actions">

                    <button
                        className="clear-cart-btn"
                        onClick={clearCart}
                    >
                        Clear Cart
                    </button>

                    <button
                        className="place-order-btn"
                        onClick={() => navigate("/checkout")}
                    >
                        Proceed to Checkout
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Cart;
