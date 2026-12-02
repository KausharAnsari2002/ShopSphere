
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
    return (
        <div className="home">
            <h1>Welcome to ShopSphere</h1>

            <p>
                Discover amazing products at the best prices.
            </p>

            <Link to="/products" className="shop-btn">
                Shop Now
            </Link>
        </div>
    );
}

export default Home;
