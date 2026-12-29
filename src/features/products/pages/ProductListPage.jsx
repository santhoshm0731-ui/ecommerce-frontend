import { useState, useEffect } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { getProducts } from "../api/productApi";
import ProductCard from "../components/ProductCard";
import SubcategoryBar from "../components/SubcategoryBar";
import FilterSidebar from "../components/FilterSidebar";
import ActiveFilters from "../components/ActiveFilters";
import SortBar from "../components/SortBar";
import SEO from "../../../components/SEO";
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
    const [next, setNext] = useState(null);
    const [previous, setPrevious] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Number(searchParams.get("page")) || 1;
    const search = searchParams.get("search");
    const query = searchParams.toString();
    const visibleProducts = products.filter(product => product.is_active);

    useEffect(() => {
        let ignore = false;

        async function loadProducts() {
            setLoading(true);
            setError(null);
            const params = new URLSearchParams(query);

            try {
                const data = await getProducts(
                    Number(params.get("page")) || 1,
                    params.get("category"),
                    params.get("search"),
                    params.get("subcategory"),
                    params.get("subcategory_name"),
                    {
                        min_price: params.get("min_price"),
                        max_price: params.get("max_price"),
                        size: params.get("size"),
                        color: params.get("color"),
                        in_stock: params.get("in_stock"),
                        new_arrivals: params.get("new_arrivals"),
                        ordering: params.get("ordering")
                    }
                );

                if (!ignore) {
                    setProducts(data.results);
                    setNext(data.next);
                    setPrevious(data.previous);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message || "Unable to load products");
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadProducts();

        return () => {
            ignore = true;
        };
    }, [query]);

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

            <SubcategoryBar />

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
                        <p className="product-list__status" role="alert">{error}</p>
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
                                    <p>Try changing your filters.</p>
                                </div>
                            ) : (
                                <div className="product-grid">
                                    {visibleProducts.map(product => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            filters={searchParams}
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
  title="Shop All Products"
  description="Explore the latest fashion and clothing collections at VASTHRAA."
  path="/products"
/>
        </main>
    );
}

export default ProductListPage;
