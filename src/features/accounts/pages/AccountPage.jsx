import { useAuth } from "../../auth/hooks/useAuth";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateProfile } from "../api/accountApi";
import { User, MapPin, Package } from "lucide-react";
import AddressList from "../components/AddressList";
import "../styles/Account.css";

function AccountPage() {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();

const [isEditing, setIsEditing] = useState(false);
const [saving, setSaving] = useState(false);
const [error, setError] = useState("");
const [activeTab, setActiveTab] = useState("profile");

const [form, setForm] = useState({
    first_name: "",
    last_name: ""
});
function handleEdit() {
    setForm({
        first_name: user.first_name ?? "",
        last_name: user.last_name ?? ""
    });

    setError("");
    setIsEditing(true);
}

function handleChange(e) {
    const { name, value } = e.target;

    setForm(prev => ({
        ...prev,
        [name]: value
    }));
}
async function handleSave(e) {
    e.preventDefault();
    setError("");

    if (!form.first_name.trim()) {
        setError("First name is required.");
        return;
    }

    setSaving(true);

    try {
        await updateProfile({
            first_name: form.first_name.trim(),
            last_name: form.last_name.trim()
        });

        await refreshUser();

        setIsEditing(false);

    } catch {
        setError("Unable to update profile. Please try again.");
    } finally {
        setSaving(false);
    }
}

    return (
        <main className="account-page">

            <h1>My account</h1>
            <p className="account-subtitle">
                Welcome back{user?.name ? `, ${user.name}` : ""}
            </p>

            <div className="account-layout">

                <aside className="account-sidebar">
                    <button
    className={activeTab === "profile" ? "account-active" : ""}
    onClick={() => setActiveTab("profile")}
>
    <User size={19} />
    Personal information
</button>

<button
    className={activeTab === "addresses" ? "account-active" : ""}
    onClick={() => setActiveTab("addresses")}
>
    <MapPin size={19} />
    My addresses
</button>

                    <button type="button" onClick={() => navigate("/orders")}>
                        <Package size={19} />
                        My orders
                    </button>
                </aside>

                <section className="surface account-content">
    {activeTab === "profile" ? (
        <>
              <h2>Personal information</h2>

    {isEditing ? (
        <form onSubmit={handleSave}>

            <div className="profile-field">
                <label htmlFor="first_name">First name</label>
                <input
                    id="first_name"
                    name="first_name"
                    value={form.first_name}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="profile-field">
                <label htmlFor="last_name">Last name</label>
                <input
                    id="last_name"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                />
            </div>

            {error && <p className="profile-error">{error}</p>}

            <div className="profile-actions">
                <button
                    type="submit"
                    className="button button--primary profile-edit"
                    disabled={saving}
                >
                    {saving ? "Saving…" : "Save changes"}
                </button>

                <button
                    type="button"
                    className="button profile-cancel"
                    disabled={saving}
                    onClick={() => setIsEditing(false)}
                >
                    Cancel
                </button>
            </div>

        </form>
    ) : (
        <>
            <div className="profile-field">
                <label>Full name</label>
                <p>{`${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim()}</p>
            </div>

            <div className="profile-field">
                <label>Email address</label>
                <p>{user?.email}</p>
            </div>

            <div className="profile-field">
                <label>Phone number</label>
                <p>{user?.phone}</p>
            </div>

            <button
                className="button button--primary profile-edit"
                onClick={handleEdit}
            >
                Edit profile
            </button>
        </>
    )}
        </>
    ) : (
        <AddressList />
    )}
</section>

            </div>
        </main>
    );
}

export default AccountPage;