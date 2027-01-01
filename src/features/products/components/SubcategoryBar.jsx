import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getSubcategories } from "../api/subcategoryApi";
import StylePicker from "./StylePicker";
import LoadError from "../../../components/LoadError";

const categories = [
    { id: null, name: "All" },
    { id: "2", name: "Men" },
    { id: "4", name: "Women" },
    { id: "3", name: "Kids" }
];

function SubcategoryBar({ showError }) {
    const [subcategories, setSubcategories] = useState([]);
    const [error, setError] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const [searchParams, setSearchParams] = useSearchParams();

    const category = searchParams.get("category");
    const styleId = searchParams.get("subcategory");
    const selected = searchParams.get("subcategory_name")
        || subcategories.find(item => String(item.id) === styleId)?.name;

    useEffect(() => {
        let ignore = false;

        async function loadSubcategories() {
            try {
                const data = await getSubcategories();
                if (!ignore) {
                    setSubcategories(data);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err);
                }
            }
        }

        loadSubcategories();

        return () => {
            ignore = true;
        };
    }, [attempt]);

    const filteredSubcategories = [
        ...new Set(
            subcategories
                .filter(item => (
                    item.is_active
                    && (!category || String(item.category) === category)
                ))
                .map(item => item.name)
        )
    ];
    // Keep the chosen style in the first two shortcuts, even on small screens.
    const shortcuts = selected && !filteredSubcategories.slice(0, 2).includes(selected)
        ? [selected, ...filteredSubcategories.filter(name => name !== selected)]
        : filteredSubcategories;

    function selectCategory(id) {
        const params = new URLSearchParams(searchParams);
        params.delete("subcategory");
        params.delete("subcategory_name");
        params.delete("size");
        params.delete("page");

        if (id) {
            params.set("category", id);
        } else {
            params.delete("category");
        }

        setSearchParams(params);
    }

    function selectSubcategory(name) {
        const params = new URLSearchParams(searchParams);
        params.delete("subcategory");
        params.delete("page");

        if (name) {
            params.set("subcategory_name", name);
        } else {
            params.delete("subcategory_name");
        }

        setSearchParams(params);
    }

    return (
        <div className="product-filters">
            <div className="category-filter" role="group" aria-label="Filter by category">
                <span className="product-filters__label">Category</span>
                {categories.map(option => (
                    <button
                        key={option.name}
                        type="button"
                        className={(category ?? null) === option.id ? "active" : ""}
                        aria-pressed={(category ?? null) === option.id}
                        onClick={() => selectCategory(option.id)}
                    >
                        {option.name}
                    </button>
                ))}
            </div>

            <div className="subcategory-filter" role="group" aria-label="Filter by subcategory">
                <span className="product-filters__label">Style</span>
                <div className="style-shortcuts">
                    <button
                        type="button"
                        className={!selected ? "active" : ""}
                        aria-pressed={!selected}
                        onClick={() => selectSubcategory(null)}
                    >
                        All styles
                    </button>
                    {shortcuts.slice(0, 5).map(name => (
                        <button
                            key={name}
                            type="button"
                            className={selected === name ? "active" : ""}
                            aria-pressed={selected === name}
                            onClick={() => selectSubcategory(name)}
                        >
                            {name}
                        </button>
                    ))}
                </div>
                {filteredSubcategories.length > 2 && (
                    <StylePicker
                        key={category}
                        styles={filteredSubcategories}
                        selected={selected}
                        onSelect={selectSubcategory}
                    />
                )}
            </div>

            {showError && error && (
                <LoadError
                    compact
                    error={error}
                    title="We couldn’t load the style filters"
                    onRetry={() => {
                        setError(null);
                        setAttempt(value => value + 1);
                    }}
                />
            )}
        </div>
    );
}

export default SubcategoryBar;
