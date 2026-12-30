import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { getProducts } from "../api/productApi";
import { productImage, productPath } from "../productSearch";

function ProductSearch() {
    const navigate = useNavigate();
    const location = useLocation();
    const [params, setParams] = useSearchParams();
    const applied = params.get("search")?.trim() || "";
    const [locationKey, setLocationKey] = useState(location.key);
    const [value, setValue] = useState(applied);
    const [open, setOpen] = useState(false);
    const [products, setProducts] = useState([]);
    const [status, setStatus] = useState("Searching…");
    const [selected, setSelected] = useState(-1);
    const input = useRef(null);
    const list = useRef(null);
    const query = value.trim().replace(/\s+/g, " ");
    const expanded = open && query.length >= 2;

    // Reset the draft on navigation without remounting a focused search field.
    if (locationKey !== location.key) {
        setLocationKey(location.key);
        setValue(applied);
        close();
    }

    useEffect(() => {
        if (!expanded) return;
        const controller = new AbortController();
        const { signal } = controller;
        const timer = setTimeout(async () => {
            try {
                const data = await getProducts({ search: query, page_size: 5 }, signal);
                if (signal.aborted) return;
                const matches = data.results.filter(product => product.is_active);
                setProducts(matches);
                setStatus(matches.length ? "" : "No matching products");
            } catch {
                if (!signal.aborted) setStatus("Suggestions unavailable. Press Enter to search.");
            }
        }, 250);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query, expanded]);

    useEffect(() => {
        if (selected >= 0) list.current?.children[selected]?.scrollIntoView({ block: "nearest" });
    }, [selected]);

    function close() {
        setOpen(false);
        setSelected(-1);
        setProducts([]);
        setStatus("Searching…");
    }

    function clear() {
        close();
        setValue("");
        input.current.focus();
        if (applied) {
            const next = new URLSearchParams(params);
            next.delete("search");
            next.delete("page");
            setParams(next);
            window.scrollTo(0, 0);
        }
    }

    function showResults(product) {
        input.current.blur();
        close();
        navigate(product ? productPath(product) : `/products?search=${encodeURIComponent(query)}`);
        window.scrollTo(0, 0);
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (!query) {
            clear();
            return;
        }
        showResults(products[selected]);
    }

    function handleChange(event) {
        const text = event.target.value;
        setValue(text);
        setSelected(-1);
        if (!text && applied) {
            clear();
            return;
        }
        if (text.trim().replace(/\s+/g, " ") !== query) {
            setProducts([]);
            setStatus("Searching…");
        }
        setOpen(true);
    }

    function handleKeyDown(event) {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape" && expanded) {
            event.preventDefault();
            close();
        }
        if (query.length < 2 || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
        event.preventDefault();
        setOpen(true);
        if (!products.length) return;
        // The last option opens the full results page.
        const count = products.length + 1;
        setSelected(index => event.key === "ArrowDown"
            ? (index + 1) % count
            : (index <= 0 ? count - 1 : index - 1));
    }

    return (
        <form className="site-navbar__search" role="search" onSubmit={handleSubmit}>
            <input
                ref={input}
                type="search"
                role="combobox"
                autoComplete="off"
                aria-label="Search products"
                aria-autocomplete="list"
                aria-expanded={expanded}
                aria-controls={expanded ? "product-suggestions" : undefined}
                aria-activedescendant={selected >= 0 ? `suggestion-${selected}` : undefined}
                placeholder="Search the collection"
                value={value}
                onChange={handleChange}
                onFocus={() => setOpen(true)}
                onBlur={close}
                onKeyDown={handleKeyDown}
            />
            {value && (
                <button type="button" className="search-clear" aria-label="Clear search" onClick={clear}>
                    <X size={16} aria-hidden="true" />
                </button>
            )}
            <button type="submit" aria-label="Search products">
                <Search size={18} aria-hidden="true" />
            </button>
            {expanded && (
                <div className="search-suggestions" onMouseDown={event => event.preventDefault()}>
                    {status && <p role="status">{status}</p>}
                    <ul ref={list} id="product-suggestions" role="listbox" aria-label="Product suggestions">
                        {products.map((product, index) => {
                            const image = productImage(product);
                            return (
                                <li key={product.id} role="option" id={`suggestion-${index}`}
                                    aria-selected={index === selected}
                                    onClick={() => showResults(product)}>
                                    {image ? <img src={image.image} alt="" /> : <Search size={16} aria-hidden="true" />}
                                    <span>{product.name}</span>
                                </li>
                            );
                        })}
                        {products.length > 0 && (
                            <li role="option" id={`suggestion-${products.length}`}
                                aria-selected={selected === products.length}
                                onClick={() => showResults()}>
                                View all results <ArrowUpRight size={16} aria-hidden="true" />
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </form>
    );
}

export default ProductSearch;
