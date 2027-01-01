import { useEffect } from "react";
import { RefreshCw, WifiOff, CircleAlert } from "lucide-react";
import "../styles/LoadError.css";

function LoadError({ error, title, onRetry, compact = false, children }) {
    const offline = !navigator.onLine;
    const connectionIssue = offline || ["ERR_NETWORK", "ECONNABORTED", "ETIMEDOUT"].includes(error?.code);
    const Icon = connectionIssue ? WifiOff : CircleAlert;

    useEffect(() => {
        if (!connectionIssue) return;
        window.addEventListener("online", onRetry);
        return () => window.removeEventListener("online", onRetry);
    }, [connectionIssue, onRetry]);

    return (
        <div className={compact ? "load-error load-error--compact" : "load-error"}>
            <Icon size={compact ? 20 : 28} aria-hidden="true" />
            <div role="alert">
                <h2>{title}</h2>
                <p>
                    {offline
                        ? "You’re offline. We’ll try again when you reconnect."
                        : connectionIssue
                            ? "Check your internet connection and try again."
                            : "Please try again in a moment."}
                </p>
            </div>
            <div className="load-error__actions">
                <button type="button" className="button button--primary" onClick={onRetry}>
                    <RefreshCw size={16} aria-hidden="true" />
                    Try again
                </button>
                {children}
            </div>
        </div>
    );
}

export default LoadError;
