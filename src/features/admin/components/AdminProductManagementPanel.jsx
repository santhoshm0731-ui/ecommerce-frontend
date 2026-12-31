import { useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import {
    deleteAdminProductImage,
    deleteAdminVariant,
    getAdminErrorMessage,
    saveAdminProductImage,
    saveAdminVariant
} from "../api/adminApi";

const emptyVariant = { size: "", color: "", price: "", stock: "", is_active: true };

function AdminProductManagementPanel({ product, onProductChange }) {
    const [variantForm, setVariantForm] = useState(emptyVariant);
    const [editingVariantId, setEditingVariantId] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [imageAlt, setImageAlt] = useState("");
    const [isPrimary, setIsPrimary] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    function editVariant(variant) {
        setVariantForm({
            size: variant.size,
            color: variant.color,
            price: variant.price,
            stock: variant.stock,
            is_active: variant.is_active
        });
        setEditingVariantId(variant.id);
        setError("");
    }

    async function submitVariant(event) {
        event.preventDefault();
        setSaving(true);
        setError("");
        setNotice("");
        try {
            const saved = await saveAdminVariant({
                ...variantForm,
                product: product.id,
                size: variantForm.size.trim(),
                color: variantForm.color.trim(),
                price: Number(variantForm.price),
                stock: Number(variantForm.stock)
            }, editingVariantId);
            const variants = editingVariantId
                ? product.variants.map(item => item.id === saved.id ? saved : item)
                : [...product.variants, saved];
            onProductChange({ ...product, variants });
            setVariantForm(emptyVariant);
            setEditingVariantId(null);
            setNotice(editingVariantId ? "Variant saved." : "Variant added.");
        } catch (requestError) {
            setError(getAdminErrorMessage(requestError, "Could not save this variant."));
        } finally {
            setSaving(false);
        }
    }

    async function removeVariant(variant) {
        if (!window.confirm(`Delete the ${variant.color} / ${variant.size} variant?`)) return;
        setError("");
        setNotice("");
        try {
            await deleteAdminVariant(variant.id);
            onProductChange({
                ...product,
                variants: product.variants.filter(item => item.id !== variant.id)
            });
            if (editingVariantId === variant.id) {
                setVariantForm(emptyVariant);
                setEditingVariantId(null);
            }
            setNotice("Variant deleted.");
        } catch (requestError) {
            setError(getAdminErrorMessage(requestError, "Could not delete this variant."));
        }
    }

    async function submitImage(event) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!imageFile) {
            setError("Choose an image file to upload.");
            return;
        }
        setSaving(true);
        setError("");
        setNotice("");
        try {
            const formData = new FormData();
            formData.append("product", String(product.id));
            formData.append("image", imageFile);
            formData.append("alt_text", imageAlt.trim());
            formData.append("is_primary", String(isPrimary));
            const saved = await saveAdminProductImage(formData);
            const images = isPrimary
                ? product.images.map(image => ({ ...image, is_primary: false }))
                : [...product.images];
            onProductChange({ ...product, images: [...images, saved] });
            setImageFile(null);
            setImageAlt("");
            setIsPrimary(false);
            form.reset();
            setNotice("Product image uploaded.");
        } catch (requestError) {
            setError(getAdminErrorMessage(requestError, "Could not upload this image."));
        } finally {
            setSaving(false);
        }
    }

    async function removeImage(image) {
        if (!window.confirm("Delete this product image?")) return;
        setError("");
        setNotice("");
        try {
            await deleteAdminProductImage(image.id);
            onProductChange({
                ...product,
                images: product.images.filter(item => item.id !== image.id)
            });
            setNotice("Image deleted.");
        } catch (requestError) {
            setError(getAdminErrorMessage(requestError, "Could not delete this image."));
        }
    }

    async function makePrimary(image) {
        setError("");
        setNotice("");
        try {
            const formData = new FormData();
            formData.append("is_primary", "true");
            const updated = await saveAdminProductImage(formData, image.id);
            onProductChange({
                ...product,
                images: product.images.map(item => item.id === updated.id
                    ? updated
                    : { ...item, is_primary: false })
            });
            setNotice("Primary image updated.");
        } catch (requestError) {
            setError(getAdminErrorMessage(requestError, "Could not update the primary image."));
        }
    }

    return (
        <section className="admin-panel admin-product-management">
            <div className="admin-panel__heading">
                <div><p className="admin-eyebrow">PRODUCT CONTENT</p><h2>{product.name}: variants and images</h2></div>
            </div>
            {error && <div className="admin-alert" role="alert">{error}</div>}
            {notice && <div className="admin-notice" role="status">{notice}</div>}

            <div className="admin-management-grid">
                <div>
                    <h3 className="admin-section-title">Variants</h3>
                    {product.variants.length ? (
                        <div className="admin-table-wrap">
                            <table className="admin-table">
                                <thead><tr><th>Color</th><th>Size</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
                                <tbody>{product.variants.map(variant => (
                                    <tr key={variant.id}>
                                        <td>{variant.color}</td><td>{variant.size}</td>
                                        <td>₹{Number(variant.price).toLocaleString("en-IN")}</td>
                                        <td>{variant.stock}</td>
                                        <td>{variant.is_active ? "Active" : "Hidden"}</td>
                                        <td><div className="admin-row-actions">
                                            <button className="admin-icon-button" aria-label={`Edit ${variant.color} ${variant.size}`} onClick={() => editVariant(variant)}><Pencil size={15} /></button>
                                            <button className="admin-icon-button admin-icon-button--danger" aria-label={`Delete ${variant.color} ${variant.size}`} onClick={() => removeVariant(variant)}><Trash2 size={15} /></button>
                                        </div></td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    ) : <p className="admin-empty">No variants added yet.</p>}
                    <form className="admin-form admin-form--compact" onSubmit={submitVariant}>
                        <label>Color<input required maxLength={20} value={variantForm.color} onChange={event => setVariantForm(current => ({ ...current, color: event.target.value }))} /></label>
                        <label>Size<input required maxLength={20} value={variantForm.size} onChange={event => setVariantForm(current => ({ ...current, size: event.target.value }))} /></label>
                        <label>Price (₹)<input required type="number" min="0.01" step="0.01" value={variantForm.price} onChange={event => setVariantForm(current => ({ ...current, price: event.target.value }))} /></label>
                        <label>Stock<input required type="number" min="0" step="1" value={variantForm.stock} onChange={event => setVariantForm(current => ({ ...current, stock: event.target.value }))} /></label>
                        <label className="admin-checkbox"><input type="checkbox" checked={variantForm.is_active} onChange={event => setVariantForm(current => ({ ...current, is_active: event.target.checked }))} /><span>Available for sale</span></label>
                        <div className="admin-form__actions">
                            {editingVariantId && <button type="button" className="admin-button admin-button--secondary" onClick={() => { setVariantForm(emptyVariant); setEditingVariantId(null); }}>Cancel edit</button>}
                            <button type="submit" className="admin-button admin-button--primary" disabled={saving}>{saving ? "Saving…" : editingVariantId ? <><Check size={15} /> Save variant</> : <><Plus size={15} /> Add variant</>}</button>
                        </div>
                    </form>
                </div>

                <div>
                    <h3 className="admin-section-title">Images</h3>
                    {product.images.length ? (
                        <div className="admin-image-grid">
                            {product.images.map(image => (
                                <article className="admin-image-card" key={image.id}>
                                    <img src={image.image} alt={image.alt_text} />
                                    <div><strong>{image.alt_text}</strong>{image.is_primary && <span className="admin-status admin-status--delivered">Primary</span>}</div>
                                    <div className="admin-row-actions">
                                        {!image.is_primary && <button className="admin-button admin-button--small" onClick={() => makePrimary(image)}>Make primary</button>}
                                        <button className="admin-icon-button admin-icon-button--danger" aria-label={`Delete image ${image.alt_text}`} onClick={() => removeImage(image)}><Trash2 size={15} /></button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : <p className="admin-empty">No images uploaded yet.</p>}
                    <form className="admin-form admin-form--compact" onSubmit={submitImage}>
                        <label className="admin-form__wide">Image file<input required type="file" accept="image/*" onChange={event => setImageFile(event.target.files?.[0] ?? null)} /></label>
                        <label className="admin-form__wide">Image description<input required maxLength={100} value={imageAlt} onChange={event => setImageAlt(event.target.value)} placeholder="Describe the image, e.g. Sky Blue front view" /></label>
                        <label className="admin-checkbox"><input type="checkbox" checked={isPrimary} onChange={event => setIsPrimary(event.target.checked)} /><span>Set as primary image</span></label>
                        <div className="admin-form__actions"><button type="submit" className="admin-button admin-button--primary" disabled={saving}>{saving ? "Uploading…" : <><Plus size={15} /> Upload image</>}</button></div>
                    </form>
                </div>
            </div>
        </section>
    );
}

export default AdminProductManagementPanel;
