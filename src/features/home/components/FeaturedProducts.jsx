import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../../products/api/productApi";
import ProductCard from "../../products/components/ProductCard";
import "../../products/styles/ProductListPage.css";

function FeaturedProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

  useEffect(() => {
    async function loadProducts() {
        try {
            const [men, women, kids] = await Promise.all([
                getProducts(1, 2),
                getProducts(1, 4),
                getProducts(1, 3)
            ]);

            const featured = [
                ...men.results.filter(p => p.is_active).slice(0, 2),
                ...women.results.filter(p => p.is_active).slice(0, 2),
                ...kids.results.filter(p => p.is_active).slice(0, 2)
            ];

            setProducts(featured);
        } catch {
            setError("Unable to load products");
        } finally {
            setLoading(false);
        }
    }

    loadProducts();
}, []);

    return (
        <section className="home-featured">
            <div className="home-section-heading home-section-heading--featured">
                <div>
                    <span className="home-eyebrow">A FEW GOOD FINDS</span>
                    <h2>In the rotation.</h2>
                </div>
                <Link to="/products" className="home-text-link">
                    Shop all styles
                    <span aria-hidden="true">→</span>
                </Link>
            </div>

            {loading ? (
                <p>Loading products...</p>
            ) : error ? (
                <p>{error}</p>
            ) : products.length === 0 ? (
                <p>No products available.</p>
            ) : (
                <div className="home-featured-grid">
                    {products.map(product => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

export default FeaturedProducts;