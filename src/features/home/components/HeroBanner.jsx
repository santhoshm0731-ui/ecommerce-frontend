import { Link } from "react-router-dom";

function HeroBanner() {
    return (
        <section className="hero-banner">
            <div className="hero-content">
                <span>NEW SEASON COLLECTION</span>
                <h1>Style Starts Here.</h1>
                <p>Discover fashion that defines you.</p>

                <Link to="/products" className="shop-button">
                    Shop Now
                </Link>
            </div>
        </section>
    );
}

export default HeroBanner;