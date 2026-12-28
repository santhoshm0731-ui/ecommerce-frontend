import { useSearchParams } from "react-router-dom";
import "../styles/FilterSidebar.css";

const categorySizes = {
    "2": ["S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36"],
    "3": ["2–3Y", "4–5Y", "6–7Y", "8–9Y", "10–11Y"],
    "4": ["XS", "S", "M", "L", "XL", "26", "28", "30", "32", "34"]
};

const allSizes = [...new Set(Object.values(categorySizes).flat())];

const colors = [
    { name: "Black", swatch: "var(--swatch-black)" },
    { name: "White", swatch: "var(--swatch-white)" },
    { name: "Grey", swatch: "var(--swatch-grey)" },
    { name: "Blue", swatch: "var(--swatch-blue)" },
    { name: "Navy", swatch: "var(--swatch-navy)" },
    { name: "Pink", swatch: "var(--swatch-pink)" },
    { name: "Beige", swatch: "var(--swatch-beige)" },
    { name: "Cream", swatch: "var(--swatch-cream)" },
    { name: "Brown", swatch: "var(--swatch-brown)" },
    { name: "Maroon", swatch: "var(--swatch-maroon)" },
    { name: "Lavender", swatch: "var(--swatch-lavender)" },
    { name: "Sage Green", swatch: "var(--swatch-sage-green)" },
    { name: "Yellow", swatch: "var(--swatch-yellow)" },
    { name: "Teal", swatch: "var(--swatch-teal)" },
    { name: "Mustard", swatch: "var(--swatch-mustard)" },
    { name: "Indigo", swatch: "var(--swatch-indigo)" },
    { name: "Ivory", swatch: "var(--swatch-ivory)" },
    { name: "Burgundy", swatch: "var(--swatch-burgundy)" },
    { name: "Champagne", swatch: "var(--swatch-champagne)" },
    { name: "Light Blue", swatch: "var(--swatch-light-blue)" }
];

const filterKeys = [
    "min_price",
    "max_price",
    "size",
    "color",
    "in_stock",
    "new_arrivals"
];

function FilterSidebar() {
    const [searchParams, setSearchParams] = useSearchParams();
    const category = searchParams.get("category");
    const sizes = categorySizes[category] ?? allSizes;

    function updateFilters(values) {
        const params = new URLSearchParams(searchParams);

        Object.entries(values).forEach(([key, value]) => {
            if (value === null || value === "") {
                params.delete(key);
            } else {
                params.set(key, value);
            }
        });

        params.delete("page");
        setSearchParams(params);
    }

    function toggleFilter(key, value) {
        updateFilters({
            [key]: searchParams.get(key) === String(value)
                ? null
                : value
        });
    }

    function clearFilters() {
        const params = new URLSearchParams(searchParams);

        filterKeys.forEach(key => params.delete(key));

        params.delete("page");
        setSearchParams(params);
    }

    function applyPrice(e) {
        e.preventDefault();

        const form = new FormData(e.currentTarget);
        const min = form.get("min_price");
        const max = form.get("max_price");

        if (min && max && Number(min) > Number(max)) {
            alert("Minimum price cannot exceed maximum price");
            return;
        }

        updateFilters({
            min_price: min,
            max_price: max
        });
    }

    return (
        <aside id="product-filters" className="filter-sidebar">

            <div className="filter-header">
                <h3>Filters</h3>
                <button onClick={clearFilters}>
                    Clear all
                </button>
            </div>

            {/* Budget Shopping */}

            <section className="filter-section">
                <h4>Budget</h4>

                <div className="budget-options">
                    {[499, 999, 1499].map(price => (
                        <button
                            key={price}
                            className={
                                searchParams.get("max_price") === String(price)
                                && !searchParams.get("min_price")
                                    ? "selected"
                                    : ""
                            }
                            onClick={() => updateFilters({
                                min_price: null,
                                max_price: price
                            })}
                        >
                            ₹{price} or less
                        </button>
                    ))}
                </div>
            </section>

            {/* Custom Price */}

            <section className="filter-section">
                <h4>Price range</h4>

                <form
                    onSubmit={applyPrice}
                    key={`${searchParams.get("min_price")}-${searchParams.get("max_price")}`}
                >
                    <div className="price-inputs">
                        <input
                            type="number"
                            name="min_price"
                            placeholder="Min ₹"
                            aria-label="Minimum price"
                            min="0"
                            defaultValue={searchParams.get("min_price") || ""}
                        />

                        <span>–</span>

                        <input
                            type="number"
                            name="max_price"
                            placeholder="Max ₹"
                            aria-label="Maximum price"
                            min="0"
                            defaultValue={searchParams.get("max_price") || ""}
                        />
                    </div>

                    <button className="button apply-price" type="submit">
                        Apply
                    </button>
                </form>
            </section>

            {/* Size */}

            <section className="filter-section">
                <h4>Size</h4>

                <div className="size-options">
                    {sizes.map(size => (
                        <button
                            key={size}
                            className={
                                searchParams.get("size") === size
                                    ? "selected"
                                    : ""
                            }
                            aria-pressed={searchParams.get("size") === size}
                            onClick={() => toggleFilter("size", size)}
                        >
                            {size}
                        </button>
                    ))}
                </div>
            </section>

            {/* Colors */}

            <section className="filter-section">
                <h4>Color</h4>

                <div className="color-options">
                    {colors.map(color => (
                        <button
                            key={color.name}
                            title={color.name}
                            aria-label={color.name}
                            aria-pressed={searchParams.get("color") === color.name}
                            className={
                                searchParams.get("color") === color.name
                                    ? "color-swatch selected-color"
                                    : "color-swatch"
                            }
                            style={{ backgroundColor: color.swatch }}
                            onClick={() => toggleFilter("color", color.name)}
                        />
                    ))}
                </div>

                {searchParams.get("color") && (
                    <p className="selected-color-name">
                        Selected: {searchParams.get("color")}
                    </p>
                )}
            </section>

            {/* Availability */}

            <section className="filter-section">
                <h4>Availability</h4>

                <label className="filter-checkbox">
                    <input
                        type="checkbox"
                        checked={searchParams.get("in_stock") === "true"}
                        onChange={() => toggleFilter("in_stock", "true")}
                    />
                    In stock only
                </label>
            </section>

            {/* New Arrivals */}

            <section className="filter-section">
                <h4>Discover</h4>

                <label className="filter-checkbox">
                    <input
                        type="checkbox"
                        checked={searchParams.get("new_arrivals") === "true"}
                        onChange={() => toggleFilter("new_arrivals", "true")}
                    />
                    New arrivals
                </label>

                <small className="filter-hint">
                    Explore styles added in the last 30 days.
                </small>
            </section>

        </aside>
    );
}

export default FilterSidebar;