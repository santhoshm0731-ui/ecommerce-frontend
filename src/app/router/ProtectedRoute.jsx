import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/hooks/useAuth";
import LoadError from "../../components/LoadError";

function ProtectedRoute() {
    const { isAuthenticated, loading, sessionError, retrySession } = useAuth();
    const location = useLocation();

    if (loading) {
        return <p>Loading...</p>;
    }

    if (sessionError && !isAuthenticated) {
        return (
            <main>
                <LoadError error={sessionError} title="We couldn’t verify your session" onRetry={retrySession} />
            </main>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;
