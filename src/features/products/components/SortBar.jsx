import { useSearchParams } from "react-router-dom";

function SortBar() {
    const [searchParams, setSearchParams] = useSearchParams();

    function handleSort(e) {
        const params = new URLSearchParams(searchParams);

        params.set("ordering", e.target.value);
        params.delete("page");

        setSearchParams(params);
    }

    return (
        <div className="sort-bar">
            <label htmlFor="product-sort">Sort by:</label>

            <select
                id="product-sort"
                value={searchParams.get("ordering") || "-created_at"}
                onChange={handleSort}
            >
                <option value="-created_at">Latest</option>
                <option value="min_price">Price: Low to High</option>
                <option value="-min_price">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
                <option value="-name">Name: Z to A</option>
            </select>
        </div>
    );
}

export default SortBar;