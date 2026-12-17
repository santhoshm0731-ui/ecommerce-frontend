import { useState, useEffect } from "react";
import { getProducts } from "../api/productApi";
import ProductCard from "../components/ProductCard";
import { useSearchParams } from "react-router-dom";
import "../styles/ProductListPage.css";

function ProductListPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [next, setNext] = useState(null);
    const [previous, setPrevious] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const category = searchParams.get("category");
    const page = Number(searchParams.get("page")) || 1;

useEffect(() => {
    let ignore = false;

    async function loadProducts() {
        setLoading(true);
        setError(null);

        try {
            const data = await getProducts(page,category);
    

            if (!ignore) {
                setProducts(data.results);
                setNext(data.next);
                setPrevious(data.previous);
            }
        } catch (err) {
            if (!ignore) setError(err.message);
        } finally {
            if (!ignore) setLoading(false);
        }
    }

    loadProducts();

    return () => {
        ignore = true;
    };
}, [page,category]);

    if (loading) return <p>Loading products...</p>;

    if (error) return <p>{error}</p>;

    function changePage(newPage) {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage);
    setSearchParams(params);
}

   return (
    <main className="product-list">
        <h1>All Products</h1>

        <div className="product-grid">
            {products
                .filter(product => product.is_active)
                .map(product => (
                    <ProductCard
                        key={product.id}
                        product={product}
                    />
                ))}
        </div>
<div className="pagination">
    <button
        disabled={!previous}
        onClick={() => changePage(page - 1)}
    >
        Previous
    </button>

    <span>Page {page}</span>

    <button
        disabled={!next}
        onClick={() => changePage(page + 1)}
    >
        Next
    </button>
</div>
    </main>
);
}

export default ProductListPage;