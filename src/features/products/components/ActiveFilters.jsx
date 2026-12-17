import { useSearchParams } from "react-router-dom";
import { X } from "lucide-react";

const labels = {
    min_price: "Min ₹",
    max_price: "Max ₹",
    size: "Size: ",
    color: "Color: ",
    in_stock: "In Stock",
    new_arrivals: "New Arrivals"
};

function ActiveFilters() {
    const [searchParams, setSearchParams] = useSearchParams();

    function removeFilter(key) {
        const params = new URLSearchParams(searchParams);

        params.delete(key);
        params.delete("page");

        setSearchParams(params);
    }

    return (
        <div className="active-filters">
            {Object.entries(labels).map(([key, label]) => {
                const value = searchParams.get(key);

                if (!value) return null;

                if (
                    ["in_stock", "new_arrivals"].includes(key)
                    && value !== "true"
                ) return null;

                return (
                    <button
                        key={key}
                        onClick={() => removeFilter(key)}
                    >
                        {label}
                        {value !== "true" && value}
                        <X size={14} />
                    </button>
                );
            })}
        </div>
    );
}

export default ActiveFilters;