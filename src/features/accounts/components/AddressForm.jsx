import { useState } from "react";
import { createAddress, updateAddress } from "../api/addressApi";

const emptyAddress = {
    type: "home",
    home_no: "",
    building_name: "",
    street: "",
    nearby_landmark: "",
    city: "",
    state: "",
    country: "",
    zip_code: "",
    is_default: false
};

function AddressForm({ address, onCancel, onSaved }) {
const [form, setForm] = useState(() => {
        if (!address) return { ...emptyAddress };

        return Object.fromEntries(
            Object.keys(emptyAddress).map(key => [
                key,
                address[key] ?? emptyAddress[key]
            ])
        );
    });

    const isEditing = Boolean(address);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");



    function handleChange(event) {
        const { name, value, type, checked } = event.target;
        setForm(current => ({
            ...current,
            [name]: type === "checkbox" ? checked : value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setSaving(true);
        setError("");

        try {
            if (isEditing) {
                await updateAddress(address.id, form);
            } else {
                await createAddress(form);
                setForm(emptyAddress);
            }
            await onSaved();
        } catch (err) {
            const errors =
                err.response?.data?.error ??
                err.response?.data?.Error ??
                err.response?.data;
            if (errors) {
                if (typeof errors === "string") {
                    setError(errors);
                } else {
                    setError(
                        Object.entries(errors)
                            .map(([field, messages]) => {
                                if (field === "message") return messages;
                                return `${field}: ${Array.isArray(messages) ? messages.join(" ") : messages}`;
                            })
                            .join("\n")
                    );
                }
            } else {
                setError("Unable to save address.");
            }
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="address-form" onSubmit={handleSubmit}>
            {error && <p className="profile-error address-form-error">{error}</p>}

            <div className="address-form-grid">
                <div className="profile-field">
                    <label htmlFor="address-type">Address type</label>
                    <select id="address-type" name="type" value={form.type} onChange={handleChange}>
                        <option value="home">Home</option>
                        <option value="office">Office</option>
                        <option value="other">Other</option>
                    </select>
                </div>

                <div className="profile-field">
                    <label htmlFor="home_no">House / flat number</label>
                    <input id="home_no" name="home_no" value={form.home_no} onChange={handleChange} required />
                </div>

                <div className="profile-field">
                    <label htmlFor="building_name">Building name</label>
                    <input id="building_name" name="building_name" value={form.building_name} onChange={handleChange} required />
                </div>

                <div className="profile-field">
                    <label htmlFor="street">Street</label>
                    <input id="street" name="street" value={form.street} onChange={handleChange} required />
                </div>

                <div className="profile-field">
                    <label htmlFor="nearby_landmark">Nearby landmark</label>
                    <input id="nearby_landmark" name="nearby_landmark" value={form.nearby_landmark} onChange={handleChange} required />
                </div>

                <div className="profile-field">
                    <label htmlFor="city">City</label>
                    <input id="city" name="city" value={form.city} onChange={handleChange} required />
                </div>

                <div className="profile-field">
                    <label htmlFor="state">State</label>
                    <input id="state" name="state" value={form.state} onChange={handleChange} required />
                </div>

                <div className="profile-field">
                    <label htmlFor="country">Country</label>
                    <input id="country" name="country" value={form.country} onChange={handleChange} required />
                </div>

                <div className="profile-field">
                    <label htmlFor="zip_code">ZIP Code</label>
                    <input id="zip_code" name="zip_code" value={form.zip_code} onChange={handleChange} required />
                </div>
            </div>

            <label className="address-default-check">
                <input type="checkbox" name="is_default" checked={form.is_default} onChange={handleChange} />
                Set as default address
            </label>

            <div className="profile-actions">
                <button className="button button--primary profile-edit" type="submit" disabled={saving}>
                    {saving ? "Saving…" : isEditing ? "Save changes" : "Save address"}
                </button>
                <button className="button profile-cancel" type="button" onClick={onCancel} disabled={saving}>
                    Cancel
                </button>
            </div>
        </form>
    );
}

export default AddressForm;