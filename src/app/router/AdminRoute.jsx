import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/hooks/useAuth";
import LoadError from "../../components/LoadError";
import { checkAdminAccess, getAdminErrorMessage } from "../../features/admin/api/adminApi";

function AdminRoute() {
    const { isAuthenticated, loading, sessionError, retrySession } = useAuth();
    const location = useLocation();
    const [access, setAccess] = useState("checking");
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        if (loading || !isAuthenticated) return undefined;

        let active = true;
        checkAdminAccess()
            .then(() => {
                if (active) setAccess("allowed");
            })
            .catch((requestError) => {
                if (!active) return;
                if (requestError.response?.status === 401 || requestError.response?.status === 403) {
                    setAccess("denied");
                } else {
                    setError(getAdminErrorMessage(requestError, "Could not verify administrator access."));
                    setAccess("error");
                }
            });

        return () => {
            active = false;
        };
    }, [isAuthenticated, loading, retry]);

    if (loading) return <main className="admin-state">Checking your session…</main>;
    if (sessionError && !isAuthenticated) {
        return (
            <main className="admin-state">
                <LoadError error={sessionError} title="We couldn’t verify your session" onRetry={retrySession} />
            </main>
        );
    }
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }
    if (access === "checking") return <main className="admin-state">Verifying administrator access…</main>;
    if (access === "denied") {
        return (
            <main className="admin-state">
                <div className="admin-state__panel">
                    <p className="admin-eyebrow">Access restricted</p>
                    <h1>Administrator access required</h1>
                    <p>Your account does not have permission to manage this store.</p>
                    <a className="admin-button admin-button--secondary" href="/">Return to storefront</a>
                </div>
            </main>
        );
    }
    if (access === "error") {
        return (
            <main className="admin-state">
                <div className="admin-state__panel" role="alert">
                    <h1>Could not verify access</h1>
                    <p>{error}</p>
                    <button className="admin-button admin-button--secondary" onClick={() => {
                        setAccess("checking");
                        setError("");
                        setRetry(value => value + 1);
                    }}>
                        Try again
                    </button>
                </div>
            </main>
        );
    }

    return <Outlet />;
}

export default AdminRoute;
