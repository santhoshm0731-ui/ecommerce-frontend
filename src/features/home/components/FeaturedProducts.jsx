import { Link } from "react-router-dom";

function FeaturedProducts() {
    return (
        <section className="featured-section">
            <div className="section-header">
                <h2>Trending Products</h2>
                <Link to="/products">View All</Link>
            </div>

            <p>Explore our latest collection.</p>
        </section>
    );
}

export default FeaturedProducts;