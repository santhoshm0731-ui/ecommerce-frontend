import { useState, useEffect, useMemo } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { getProducts } from "../api/productApi";
import ProductCard from "../components/ProductCard";
import SubcategoryBar from "../components/SubcategoryBar";
import FilterSidebar from "../components/FilterSidebar";
import ActiveFilters from "../components/ActiveFilters";
import SortBar from "../components/SortBar";
import SEO from "../../../components/SEO";
import LoadError from "../../../components/LoadError";
import "../styles/ProductListPage.css";

const categoryNames = {
    "2": "Men",
    "3": "Kids",
    "4": "Women"
};

function ProductListPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const [next, setNext] = useState(null);
    const [previous, setPrevious] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Number(searchParams.get("page")) || 1;
    const search = searchParams.get("search")?.trim();
    const filters = useMemo(() => ({
        category: searchParams.get("category"),
        subcategory: searchParams.get("subcategory"),
        subcategory_name: searchParams.get("subcategory_name"),
        min_price: searchParams.get("min_price"),
        max_price: searchParams.get("max_price"),
        size: searchParams.get("size"),
        color: searchParams.get("color"),
        in_stock: searchParams.get("in_stock"),
        new_arrivals: searchParams.get("new_arrivals"),
        ordering: searchParams.get("ordering")
    }), [searchParams]);
    const visibleProducts = products.filter(product => product.is_active);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        async function loadProducts() {
            setLoading(true);
            setError(null);
            try {
                const data = await getProducts({ page, search, ...filters }, signal);
                if (!signal.aborted) {
                    setProducts(data.results);
                    setNext(data.next);
                    setPrevious(data.previous);
                }
            } catch (err) {
                if (!signal.aborted) {
                    setError(err);
                }
            } finally {
                if (!signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadProducts();

        return () => controller.abort();
    }, [page, search, filters, attempt]);

    function changePage(newPage) {
        const params = new URLSearchParams(searchParams);
        params.set("page", newPage);
        setSearchParams(params);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    const title = search
        ? `Search results for "${search}"`
        : searchParams.get("subcategory_name")
            || categoryNames[searchParams.get("category")]
            || "All products";

    return (
        <main className="product-list">
            <header className="product-list__header">
                <h1>{title}</h1>
            </header>

            <SubcategoryBar key={attempt} showError={!loading && !error} />

            <div className="product-layout">
                <label className="button filter-toggle">
                    <input type="checkbox" aria-controls="product-filters" />
                    <SlidersHorizontal size={16} aria-hidden="true" />
                    Filters
                </label>
                <FilterSidebar />

                <section className="product-results" aria-label="Product results">
                    <ActiveFilters />

                    {loading ? (
                        <p className="product-list__status" role="status">Loading products...</p>
                    ) : error ? (
                        <LoadError
                            error={error}
                            title="We couldn’t load the products"
                            onRetry={() => setAttempt(value => value + 1)}
                        />
                    ) : (
                        <>
                            <div className="product-toolbar">
                                <span className="product-count">
                                    {visibleProducts.length} {visibleProducts.length === 1 ? "style" : "styles"} shown
                                </span>
                                <SortBar />
                            </div>

                            {visibleProducts.length === 0 ? (
                                <div className="empty-products">
                                    <h3>No matching products</h3>
                                    <p>{search ? "Try another search or change your filters." : "Try changing your filters."}</p>
                                </div>
                            ) : (
                                <div className="product-grid">
                                    {visibleProducts.map(product => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            filters={filters}
                                        />
                                    ))}
                                </div>
                            )}

                            {visibleProducts.length > 0 && (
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
                            )}
                        </>
                    )}
                </section>
            </div>
            <SEO
  title={search ? title : "Shop All Products"}
  description="Explore the latest fashion and clothing collections at VASTHRAA."
  path="/products"
/>
        </main>
    );
}

export default ProductListPage;
