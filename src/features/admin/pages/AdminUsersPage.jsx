import { useEffect, useState } from "react";
import { RefreshCw, Search, UserRoundCheck, UserRoundX } from "lucide-react";
import { getAdminErrorMessage, getAdminUsers, updateAdminUserStatus } from "../api/adminApi";

function AdminUsersPage() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        let active = true;
        getAdminUsers({ search })
            .then(data => {
                if (!Array.isArray(data)) throw new Error("The server returned an invalid users list.");
                if (active) setUsers(data);
            })
            .catch(requestError => {
                if (active) setError(getAdminErrorMessage(requestError, "Could not load users."));
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [search, retry]);

    async function toggleUser(user) {
        const action = user.is_active ? "deactivate" : "reactivate";
        if (user.is_active && !window.confirm(`Deactivate ${user.email}? They will no longer be able to sign in.`)) return;
        setUpdatingId(user.id);
        setError("");
        setNotice("");
        try {
            const updated = await updateAdminUserStatus(user.id, !user.is_active);
            setUsers(current => current.map(item => item.id === updated.id ? { ...item, ...updated } : item));
            setNotice(`${user.email} was ${action}d.`);
        } catch (requestError) {
            setError(getAdminErrorMessage(requestError, `Could not ${action} this user.`));
        } finally {
            setUpdatingId(null);
        }
    }

    return (
        <main className="admin-page">
            <div className="admin-page-heading">
                <div><p className="admin-eyebrow">CUSTOMER ACCOUNTS</p><h1>Users</h1><p className="admin-page-heading__sub">Review customer accounts and control storefront access.</p></div>
                <button className="admin-button admin-button--secondary" onClick={() => {
                    setError("");
                    setLoading(true);
                    setRetry(value => value + 1);
                }} disabled={loading}><RefreshCw size={16} /> Refresh</button>
            </div>

            <section className="admin-panel">
                <div className="admin-toolbar">
                    <label className="admin-search"><Search size={17} /><span className="admin-sr-only">Search users</span><input value={search} onChange={event => {
                        setSearch(event.target.value);
                        setLoading(true);
                        setError("");
                    }} placeholder="Search name, email or phone" /></label>
                    <span className="admin-toolbar__count">{users.length} customers</span>
                </div>
                {error && <div className="admin-alert" role="alert">{error}</div>}
                {notice && <div className="admin-notice" role="status">{notice}</div>}
                {loading ? <div className="admin-empty">Loading users…</div> : users.length ? (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead><tr><th>Customer</th><th>Phone</th><th>Joined</th><th>Account</th><th>Access</th></tr></thead>
                            <tbody>{users.map(user => (
                                <tr key={user.id}>
                                    <td><span className="admin-table__primary">{[user.first_name, user.last_name].filter(Boolean).join(" ") || user.email}</span><small className="admin-table__secondary">{user.email}</small></td>
                                    <td>{user.phone || "—"}</td>
                                    <td>{user.date_joined ? new Date(user.date_joined).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}</td>
                                    <td><span className={`admin-status ${user.is_active ? "admin-status--delivered" : "admin-status--cancelled"}`}>{user.is_active ? "Active" : "Inactive"}</span></td>
                                    <td><button className="admin-button admin-button--small" disabled={updatingId === user.id} onClick={() => toggleUser(user)}>
                                        {updatingId === user.id ? "Saving…" : user.is_active ? <><UserRoundX size={14} /> Deactivate</> : <><UserRoundCheck size={14} /> Reactivate</>}
                                    </button></td>
                                </tr>
                            ))}</tbody>
                        </table>
                    </div>
                ) : <div className="admin-empty">{error ? "Users could not be loaded." : search ? "No customers match that search." : "No customer accounts found."}</div>}
            </section>
        </main>
    );
}

export default AdminUsersPage;
