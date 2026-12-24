import { useAuth } from "../../auth/hooks/useAuth";
import { useState } from "react";
import { updateProfile } from "../api/accountApi";
import { User, MapPin, Package } from "lucide-react";
import AddressList from "../components/AddressList";
import "../styles/Account.css";

function AccountPage() {
    const { user, refreshUser } = useAuth();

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

            <h1>My Account</h1>
            <p className="account-subtitle">
                Welcome back, {user?.name}
            </p>

            <div className="account-layout">

                <aside className="account-sidebar">
                    <button
    className={activeTab === "profile" ? "account-active" : ""}
    onClick={() => setActiveTab("profile")}
>
    <User size={19} />
    Personal Information
</button>

<button
    className={activeTab === "addresses" ? "account-active" : ""}
    onClick={() => setActiveTab("addresses")}
>
    <MapPin size={19} />
    My Addresses
</button>

                    <button disabled>
                        <Package size={19} />
                        My Orders
                    </button>
                </aside>

                <section className="account-content">
    {activeTab === "profile" ? (
        <>
              <h2>Personal Information</h2>

    {isEditing ? (
        <form onSubmit={handleSave}>

            <div className="profile-field">
                <label htmlFor="first_name">First Name</label>
                <input
                    id="first_name"
                    name="first_name"
                    value={form.first_name}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="profile-field">
                <label htmlFor="last_name">Last Name</label>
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
                    className="profile-edit"
                    disabled={saving}
                >
                    {saving ? "SAVING..." : "SAVE CHANGES"}
                </button>

                <button
                    type="button"
                    className="profile-cancel"
                    disabled={saving}
                    onClick={() => setIsEditing(false)}
                >
                    CANCEL
                </button>
            </div>

        </form>
    ) : (
        <>
            <div className="profile-field">
                <label>Full Name</label>
                <p>{`${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim()}</p>
            </div>

            <div className="profile-field">
                <label>Email Address</label>
                <p>{user?.email}</p>
            </div>

            <div className="profile-field">
                <label>Phone Number</label>
                <p>{user?.phone}</p>
            </div>

            <button
                className="profile-edit"
                onClick={handleEdit}
            >
                EDIT PROFILE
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