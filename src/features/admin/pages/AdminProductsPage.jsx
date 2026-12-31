import { useEffect, useMemo, useState } from "react";
import { Check, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import {
    deleteAdminProduct,
    getAdminErrorMessage,
    getAdminProductOptions,
    getAdminProducts,
    saveAdminProduct
} from "../api/adminApi";
import AdminProductManagementPanel from "../components/AdminProductManagementPanel";

const emptyProduct = { name: "", description: "", subcategory: "", is_active: false };

function AdminProductsPage() {
    const [products, setProducts] = useState([]);
    const [count, setCount] = useState(0);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [hasPrevious, setHasPrevious] = useState(false);
    const [options, setOptions] = useState({ categories: [], subcategories: [] });
    const [search, setSearch] = useState("");
    const [form, setForm] = useState(emptyProduct);
    const [editingId, setEditingId] = useState(null);
    const [managingProductId, setManagingProductId] = useState(null);
    const [formOpen, setFormOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        let active = true;
        Promise.all([getAdminProducts({ page, search }), getAdminProductOptions()])
            .then(([data, productOptions]) => {
                if (!active) return;
                setProducts(data.results ?? []);
                setCount(data.count ?? data.results?.length ?? 0);
                setHasNext(Boolean(data.next));
                setHasPrevious(Boolean(data.previous));
                setOptions(productOptions);
            })
            .catch(requestError => {
                if (active) setError(getAdminErrorMessage(requestError, "Could not load the product catalog."));
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [page, search, retry]);

    const subcategories = useMemo(() => {
        const selectedCategory = Number(form.category);
        return options.subcategories.filter(subcategory =>
            !selectedCategory || subcategory.category === selectedCategory
        );
    }, [options.subcategories, form.category]);

    function startCreate() {
        setForm({ ...emptyProduct, category: "" });
        setEditingId(null);
        setError("");
        setFormOpen(true);
    }

    function startEdit(product) {
        const subcategory = options.subcategories.find(option => option.id === product.subcategory);
        setForm({
            name: product.name,
            description: product.description,
            subcategory: String(product.subcategory),
            category: subcategory ? String(subcategory.category) : "",
            is_active: product.is_active
        });
        setEditingId(product.id);
        setError("");
        setFormOpen(true);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (!form.subcategory) {
            setError("Choose a subcategory before saving this product.");
            return;
        }
        setSaving(true);
        setError("");
        setNotice("");
        try {
            await saveAdminProduct({
                name: form.name.trim(),
                description: form.description.trim(),
                subcategory: Number(form.subcategory),
                is_active: form.is_active
            }, editingId);
            setNotice(editingId ? "Product details saved." : "Product created.");
            setFormOpen(false);
            setLoading(true);
            setRetry(value => value + 1);
        } catch (requestError) {
            setError(getAdminErrorMessage(requestError, "Could not save the product. Check the required fields and try again."));
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(product) {
        if (!window.confirm(`Delete "${product.name}"? This also removes its variants and images.`)) return;
        setError("");
        setNotice("");
        try {
            await deleteAdminProduct(product.id);
            setProducts(current => current.filter(item => item.id !== product.id));
            if (managingProductId === product.id) setManagingProductId(null);
            setCount(current => Math.max(0, current - 1));
            setNotice(`${product.name} was deleted.`);
        } catch (requestError) {
            setError(getAdminErrorMessage(requestError, "Could not delete this product."));
        }
    }

    return (
        <main className="admin-page">
            <div className="admin-page-heading">
                <div><p className="admin-eyebrow">CATALOG</p><h1>Products</h1><p className="admin-page-heading__sub">Keep your product catalog fresh and accurate.</p></div>
                <button className="admin-button admin-button--primary" onClick={startCreate}><Plus size={17} /> Add product</button>
            </div>

            {error && !formOpen && <div className="admin-alert" role="alert">{error}</div>}
            {notice && <div className="admin-notice" role="status">{notice}</div>}

            {formOpen && (
                <section className="admin-panel admin-product-form">
                    <div className="admin-panel__heading">
                        <div><p className="admin-eyebrow">{editingId ? "EDIT CATALOG ITEM" : "NEW CATALOG ITEM"}</p><h2>{editingId ? "Product details" : "Add a product"}</h2></div>
                        <button type="button" className="admin-icon-button" aria-label="Close product form" onClick={() => setFormOpen(false)}><X size={19} /></button>
                    </div>
                    {error && <div className="admin-alert" role="alert">{error}</div>}
                    <form className="admin-form" onSubmit={handleSubmit}>
                        <label>Product name<input required maxLength={100} value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} /></label>
                        <label>Category<select required value={form.category ?? ""} onChange={event => setForm(current => ({ ...current, category: event.target.value, subcategory: "" }))}><option value="">Choose a category</option>{options.categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
                        <label>Subcategory<select required value={form.subcategory} onChange={event => setForm(current => ({ ...current, subcategory: event.target.value }))}><option value="">Choose a subcategory</option>{subcategories.map(subcategory => <option key={subcategory.id} value={subcategory.id}>{subcategory.name}</option>)}</select></label>
                        <label className="admin-form__wide">Description<textarea required maxLength={200} rows={3} value={form.description} onChange={event => setForm(current => ({ ...current, description: event.target.value }))} /></label>
                        <label className="admin-checkbox"><input type="checkbox" checked={form.is_active} onChange={event => setForm(current => ({ ...current, is_active: event.target.checked }))} /><span>Visible in storefront</span></label>
                        <div className="admin-form__actions"><button type="button" className="admin-button admin-button--secondary" onClick={() => setFormOpen(false)}>Cancel</button><button type="submit" className="admin-button admin-button--primary" disabled={saving}>{saving ? "Saving…" : <><Check size={16} /> Save product</>}</button></div>
                    </form>
                </section>
            )}

            <section className="admin-panel">
                <div className="admin-toolbar">
                    <label className="admin-search"><Search size={17} /><span className="admin-sr-only">Search products</span><input value={search} onChange={event => {
                        setSearch(event.target.value);
                        setPage(1);
                        setLoading(true);
                        setError("");
                    }} placeholder="Search products" /></label>
                    <span className="admin-toolbar__count">{count} products</span>
                </div>
                {loading ? <div className="admin-empty">Loading products…</div> : products.length ? (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead><tr><th>Product</th><th>Category</th><th>Variants</th><th>Visibility</th><th>Updated</th><th><span className="admin-sr-only">Actions</span></th></tr></thead>
                            <tbody>{products.map(product => {
                                const subcategory = options.subcategories.find(item => item.id === product.subcategory);
                                const category = options.categories.find(item => item.id === subcategory?.category);
                                return (
                                    <tr key={product.id}>
                                        <td><span className="admin-table__primary">{product.name}</span><small className="admin-table__secondary">ID {product.id}</small></td>
                                        <td>{category?.name ?? "—"}{subcategory ? ` / ${subcategory.name}` : ""}</td>
                                        <td>{product.variants?.length ?? 0}</td>
                                        <td><span className={`admin-status ${product.is_active ? "admin-status--delivered" : "admin-status--cancelled"}`}>{product.is_active ? "Active" : "Hidden"}</span></td>
                                        <td>{product.updated_at ? new Date(product.updated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}</td>
                                        <td><div className="admin-row-actions"><button className="admin-button admin-button--small" aria-pressed={managingProductId === product.id} onClick={() => setManagingProductId(current => current === product.id ? null : product.id)}>Variants &amp; images</button><button className="admin-icon-button" aria-label={`Edit ${product.name}`} onClick={() => startEdit(product)}><Pencil size={16} /></button><button className="admin-icon-button admin-icon-button--danger" aria-label={`Delete ${product.name}`} onClick={() => handleDelete(product)}><Trash2 size={16} /></button></div></td>
                                    </tr>
                                );
                            })}</tbody>
                        </table>
                    </div>
                ) : <div className="admin-empty">{error ? "Products could not be loaded." : search ? "No products match that search." : "Your product catalog is empty."}</div>}
                {(hasPrevious || hasNext) && (
                    <div className="admin-pagination">
                        <span>Page {page} · {count} products</span>
                        <div>
                            <button className="admin-button admin-button--secondary" disabled={!hasPrevious || loading} onClick={() => { setLoading(true); setPage(value => value - 1); }}>Previous</button>
                            <button className="admin-button admin-button--secondary" disabled={!hasNext || loading} onClick={() => { setLoading(true); setPage(value => value + 1); }}>Next</button>
                        </div>
                    </div>
                )}
            </section>
            {products.find(product => product.id === managingProductId) && (
                <AdminProductManagementPanel
                    product={products.find(product => product.id === managingProductId)}
                    onProductChange={updatedProduct => setProducts(current =>
                        current.map(product => product.id === updatedProduct.id ? updatedProduct : product)
                    )}
                />
            )}
        </main>
    );
}

export default AdminProductsPage;