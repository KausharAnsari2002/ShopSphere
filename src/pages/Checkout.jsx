
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Checkout.css";

function Checkout() {

    const navigate = useNavigate();

    const API_URL = import.meta.env.VITE_API_URL;

    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Cart
    const [cart, setCart] = useState({ items: [] });
    const [cartLoading, setCartLoading] = useState(true);

    // Shipping Address
    const [shippingAddress, setShippingAddress] = useState({
        fullName: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pinCode: ""
    });

    // Fetch Cart
    useEffect(() => {

        const fetchCart = async () => {

            try {

                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await axios.get(
                    `${API_URL}/api/cart`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setCart(response.data.cart || { items: [] });

            } catch (error) {

                console.error("Fetch Cart Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to fetch cart"
                );

            } finally {

                setCartLoading(false);

            }
        };

        fetchCart();

    }, [API_URL, navigate]);

    // Calculate Total
    const totalAmount = cart.items.reduce(
        (total, item) => {
            return total + (
                (item.product?.price || 0) * item.quantity
            );
        },
        0
    );

    // Handle Address Input
    const handleAddressChange = (e) => {

        const { name, value } = e.target;

        setShippingAddress(prev => ({
            ...prev,
            [name]: value
        }));

    };

    // Validate Shipping Address
    const validateAddress = () => {

        const {
            fullName,
            phone,
            address,
            city,
            state,
            pinCode
        } = shippingAddress;

        if (
            !fullName.trim() ||
            !phone.trim() ||
            !address.trim() ||
            !city.trim() ||
            !state.trim() ||
            !pinCode.trim()
        ) {
            return "Please fill in all shipping address fields";
        }

        if (!/^\d{10}$/.test(phone)) {
            return "Please enter a valid 10-digit mobile number";
        }

        if (!/^\d{6}$/.test(pinCode)) {
            return "Please enter a valid 6-digit PIN code";
        }

        return "";
    };

    // Place Order
    const handlePlaceOrder = async () => {

        try {

            setLoading(true);
            setError("");

            // Check Cart
            if (cart.items.length === 0) {
                setError("Your cart is empty");
                return;
            }

            // Validate Address
            const validationError = validateAddress();

            if (validationError) {
                setError(validationError);
                return;
            }

            // Check Token
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            // Place Order API
            const response = await axios.post(
                `${API_URL}/api/orders/place`,
                {
                    paymentMethod,
                    shippingAddress
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert(
                response.data.message || "Order placed successfully!"
            );

            // Navigate to Order Details
            if (response.data.order?._id) {
                navigate(`/order/${response.data.order._id}`);
            } else {
                navigate("/my-orders");
            }

        } catch (error) {

            console.error("Place Order Error:", error);

            setError(
                error.response?.data?.message ||
                "Something went wrong while placing order"
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="checkout-container">

            <h2>Checkout</h2>

            {/* Order Summary */}
            <div className="order-summary">

                <h3>Order Summary</h3>

                {cartLoading ? (

                    <p>Loading cart...</p>

                ) : cart.items.length === 0 ? (

                    <p>Your cart is empty.</p>

                ) : (

                    <>

                        {cart.items.map((item) => (

                            <div
                                className="summary-item"
                                key={item.product?._id}
                            >

                                {item.product?.image && (

                                    <img
                                        src={
                                            item.product.image.startsWith("http")
                                                ? item.product.image
                                                : `/images/${item.product.image.replace(/^\/+/, "").replace(/^images\//, "")}`
                                        }
                                        alt={item.product.name}
                                        onError={(e) => {
                                            e.target.style.display = "none";
                                        }}
                                    />

                                )}

                                <div className="summary-product-info">

                                    <h4>{item.product?.name}</h4>

                                    <p>
                                        Price: ₹{item.product?.price}
                                    </p>

                                    <p>
                                        Quantity: {item.quantity}
                                    </p>

                                    <strong>
                                        Subtotal: ₹
                                        {(
                                            (item.product?.price || 0) *
                                            item.quantity
                                        ).toLocaleString("en-IN")}
                                    </strong>

                                </div>

                            </div>

                        ))}

                        <div className="summary-total">

                            <h3>
                                Total Amount: ₹
                                {totalAmount.toLocaleString("en-IN")}
                            </h3>

                        </div>

                    </>

                )}

            </div>

            {/* Shipping Address */}
            <div className="shipping-section">

                <h3>Shipping Address</h3>

                <input
                    type="text"
                    name="fullName"
                    placeholder="Full Name"
                    value={shippingAddress.fullName}
                    onChange={handleAddressChange}
                    required
                />

                <input
                    type="tel"
                    name="phone"
                    placeholder="Mobile Number (10 digits)"
                    value={shippingAddress.phone}
                    onChange={handleAddressChange}
                    maxLength="10"
                    required
                />

                <textarea
                    name="address"
                    placeholder="Full Address / House No. / Street"
                    value={shippingAddress.address}
                    onChange={handleAddressChange}
                    required
                />

                <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={shippingAddress.city}
                    onChange={handleAddressChange}
                    required
                />

                <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={shippingAddress.state}
                    onChange={handleAddressChange}
                    required
                />

                <input
                    type="text"
                    name="pinCode"
                    placeholder="6-Digit PIN Code"
                    value={shippingAddress.pinCode}
                    onChange={handleAddressChange}
                    maxLength="6"
                    required
                />

            </div>

            {/* Payment Method */}
            <div className="payment-section">

                <h3>Select Payment Method</h3>

                <label className="payment-option">

                    <input
                        type="radio"
                        name="payment"
                        value="COD"
                        checked={paymentMethod === "COD"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                    />

                    <div>
                        <strong>Cash on Delivery</strong>
                        <p>Pay when your order arrives.</p>
                    </div>

                </label>

                <label className="payment-option">

                    <input
                        type="radio"
                        name="payment"
                        value="ONLINE"
                        checked={paymentMethod === "ONLINE"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                    />

                    <div>
                        <strong>Online Payment</strong>
                        <p>Online payment integration coming soon.</p>
                    </div>

                </label>

                {error && (
                    <p className="checkout-error">
                        {error}
                    </p>
                )}

                <button
                    className="place-order-btn"
                    onClick={handlePlaceOrder}
                    disabled={
                        loading ||
                        cartLoading ||
                        cart.items.length === 0
                    }
                >
                    {loading ? "Placing Order..." : "Place Order"}
                </button>

            </div>

        </div>

    );

}

export default Checkout;
