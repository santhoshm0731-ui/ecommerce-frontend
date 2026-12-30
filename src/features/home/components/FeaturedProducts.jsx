import { Link } from "react-router-dom";
import ProductCard from "../../products/components/ProductCard";
import "../../products/styles/ProductListPage.css";

function FeaturedProducts({ products }) {
    return (
        <section className="home-featured">
            <div className="home-section-heading">
                <h2>Featured styles</h2>
                <Link to="/products" className="text-action">
                    View all
                    <span aria-hidden="true">→</span>
                </Link>
            </div>

            <div className="home-featured-grid">
                {products.map(product => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </section>
    );
}

export default FeaturedProducts;
