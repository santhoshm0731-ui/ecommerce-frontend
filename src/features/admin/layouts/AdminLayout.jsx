import { NavLink, Outlet } from "react-router-dom";
import { ArrowUpRight, Boxes, LayoutDashboard, PackageCheck, UsersRound } from "lucide-react";
import { useAuth } from "../../auth/hooks/useAuth";
import "../styles/Admin.css";

const navigation = [
    { to: "/adminsanthosh", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/adminsanthosh/products", label: "Products", icon: Boxes },
    { to: "/adminsanthosh/orders", label: "Orders", icon: PackageCheck },
    { to: "/adminsanthosh/users", label: "Users", icon: UsersRound }
];

function AdminLayout() {
    const { user, logout } = useAuth();
    const name = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.email;

    async function handleLogout() {
        try {
            await logout();
            window.location.assign("/login");
        } catch {
            window.alert("Unable to sign out. Please try again.");
        }
    }

    return (
        <div className="admin-shell">
            <aside className="admin-sidebar">
                <a className="admin-brand" href="/adminsanthosh" aria-label="Vasthraa admin home">
                    <span className="admin-brand__mark">V</span>
                    <span>VASTHRAA <small>STUDIO / ADMIN</small></span>
                </a>
                <p className="admin-sidebar__label">WORKSPACE</p>
                <nav className="admin-navigation" aria-label="Admin navigation">
                    {navigation.map(({ to, label, icon: Icon, end }) => (
                        <NavLink key={to} to={to} end={end} className={({ isActive }) => `admin-navigation__link${isActive ? " is-active" : ""}`}>
                            <Icon size={18} strokeWidth={1.8} />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>
                <div className="admin-sidebar__bottom">
                    <a className="admin-navigation__link" href="https://www.vasthraa.shop/santhosh/" target="_blank" rel="noreferrer">
                        <ArrowUpRight size={18} />
                        <span>Django admin</span>
                    </a>
                    <a className="admin-navigation__link" href="/">
                        <span aria-hidden="true">↗</span>
                        <span>View storefront</span>
                    </a>
                </div>
            </aside>
            <div className="admin-main">
                <header className="admin-topbar">
                    <span className="admin-topbar__context">Store management</span>
                    <div className="admin-topbar__account">
                        <span className="admin-avatar" aria-hidden="true">{name?.charAt(0)?.toUpperCase() || "A"}</span>
                        <span className="admin-topbar__name">{name}</span>
                        <button type="button" className="admin-text-button" onClick={handleLogout}>Sign out</button>
                    </div>
                </header>
                <div className="admin-content">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}

export default AdminLayout;