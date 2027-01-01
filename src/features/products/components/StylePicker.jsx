import { useEffect, useMemo, useRef, useState } from "react";
import { Check, LayoutGrid, Search, X } from "lucide-react";

const byName = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

function StyleDialog({ styles, selected, onSelect, onClose }) {
    const dialog = useRef(null);
    const search = useRef(null);
    const [query, setQuery] = useState("");
    const sorted = useMemo(() => [...styles].sort(byName.compare), [styles]);
    const term = query.trim().toLowerCase();
    const matches = sorted.filter(name => name.toLowerCase().includes(term));

    useEffect(() => {
        dialog.current.showModal();
        search.current.focus();
    }, []);

    function close() {
        dialog.current.close();
        onClose();
    }

    function choose(name) {
        close();
        onSelect(name);
    }

    return (
        <dialog
            ref={dialog}
            className="style-picker"
            aria-labelledby="style-picker-title"
            onCancel={onClose}
            onClick={event => {
                if (event.target === event.currentTarget) close();
            }}
        >
            <div className="style-picker-content">
                <div className="style-picker-header">
                    <h2 id="style-picker-title">Browse styles</h2>
                    <button type="button" aria-label="Close styles" onClick={close}>
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>
                <div className="style-search">
                    <Search size={18} aria-hidden="true" />
                    <input
                        ref={search}
                        type="search"
                        aria-label="Search styles"
                        placeholder="Search styles"
                        value={query}
                        onChange={event => setQuery(event.target.value)}
                    />
                </div>
                <p role="status">
                    {matches.length
                        ? `${matches.length} ${matches.length === 1 ? "style" : "styles"}`
                        : "No matching styles. Try another search."}
                </p>
                <div className="style-options" key={term}>
                    {(term ? matches : [null, ...matches]).map(name => {
                        const active = name ? name === selected : !selected;
                        return (
                            <button
                                type="button"
                                key={name ?? ""}
                                aria-pressed={active}
                                onClick={() => choose(name)}
                            >
                                {name ?? "All styles"}
                                {active && <Check size={16} aria-hidden="true" />}
                            </button>
                        );
                    })}
                </div>
            </div>
        </dialog>
    );
}

function StylePicker({ styles, selected, onSelect }) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                className={styles.length <= 5 ? "browse-styles compact-only" : "browse-styles"}
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
            >
                <LayoutGrid size={16} aria-hidden="true" />
                Browse all ({styles.length})
            </button>
            {open && (
                <StyleDialog
                    styles={styles}
                    selected={selected}
                    onSelect={onSelect}
                    onClose={() => setOpen(false)}
                />
            )}
        </>
    );
}

export default StylePicker;
