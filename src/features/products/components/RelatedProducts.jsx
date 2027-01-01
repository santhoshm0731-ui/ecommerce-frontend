import { useEffect, useState } from "react";
import { getProducts } from "../api/productApi";
import { getSubcategories } from "../api/subcategoryApi";
import ProductCard from "./ProductCard";

const limit = 4;
const filters = { in_stock: "true" };

function RelatedProducts({ product }) {
    const { id, subcategory } = product;
    const [products, setProducts] = useState([]);

    useEffect(() => {
        if (!subcategory) return;

        const controller = new AbortController();
        const { signal } = controller;
        const matches = new Map();

        async function addMatches(scope) {
            // Allow for the current product appearing in either result set.
            const { results } = await getProducts({
                ...scope, ...filters, page_size: limit + 1
            }, signal);
            if (signal.aborted) return;

            for (const item of results) {
                if (item.id === id || !item.is_active || matches.has(item.id)) continue;
                if (!item.variants.some(v => v.is_active && v.stock > 0)) continue;
                matches.set(item.id, item);
                if (matches.size === limit) break;
            }
            setProducts([...matches.values()]);
        }

        async function loadRelated() {
            try {
                await addMatches({ subcategory });
                if (signal.aborted || matches.size === limit) return;

                const styles = await getSubcategories();
                const category = styles.find(style => style.id === subcategory)?.category;
                if (category && !signal.aborted) await addMatches({ category });
            } catch {
                // Keep any style matches if the broader collection is unavailable.
            }
        }

        loadRelated();
        return () => controller.abort();
    }, [id, subcategory]);

    if (!products.length) return null;

    return (
        <section className="related-products" aria-labelledby="related-heading">
            <h2 id="related-heading">You may also like</h2>
            <div className="related-products-grid">
                {products.map(item => (
                    <ProductCard key={item.id} product={item} filters={filters} />
                ))}
            </div>
        </section>
    );
}

export default RelatedProducts;
