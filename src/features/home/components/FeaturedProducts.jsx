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
        } catch (err) {
            setError("Unable to load products");
        } finally {
            setLoading(false);
        }
    }

    loadProducts();
}, []);

    return (
        <section className="featured-section">
            <div className="section-header">
                <h2>Trending Products</h2>
                <Link to="/products">View All</Link>
            </div>

            {loading ? (
                <p>Loading products...</p>
            ) : error ? (
                <p>{error}</p>
            ) : products.length === 0 ? (
                <p>No products available.</p>
            ) : (
                <div className="featured-grid">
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