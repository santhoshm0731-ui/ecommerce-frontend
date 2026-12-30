import { useEffect, useState } from "react";
import { ArrowUpRight, Check, RefreshCw, WifiOff } from "lucide-react";
import HangingTee from "./HangingTee";
import "../styles/CollectionStatus.css";

const shades = [
    { name: "Terracotta", color: "#af543c" },
    { name: "Sage green", color: "#70856d" },
    { name: "Midnight blue", color: "#394961" },
    { name: "Honey", color: "#bd812e" },
    { name: "Dusty rose", color: "#b86878" }
];

const messages = {
    loading: {
        label: "Loading collection",
        description: "Try a colour on the tee while we get the latest styles ready."
    },
    slow: {
        label: "Still loading",
        description: "This is taking longer than usual. You can keep trying colours or restart the request."
    },
    offline: {
        label: "You’re offline",
        heading: "Let’s reconnect.",
        description: "We’ll try again automatically when your internet connection returns."
    },
    empty: {
        label: "Featured styles",
        heading: "No styles to show yet.",
        description: "There are no featured items right now. Check again or get in touch with us."
    },
    error: {
        label: "Collection unavailable",
        heading: "We couldn’t load the styles.",
        description: "Please try again. If the problem continues, our team can help."
    }
};

function CollectionStatus({ status, onRetry }) {
    const [shade, setShade] = useState(shades[0]);
    const { label, heading, description } = messages[status];
    const loading = status === "loading" || status === "slow";

    useEffect(() => {
        if (status !== "offline") return;
        window.addEventListener("online", onRetry);
        return () => window.removeEventListener("online", onRetry);
    }, [status, onRetry]);

    function nextShade() {
        setShade(current => shades[(shades.indexOf(current) + 1) % shades.length]);
    }

    return (
        <main className="collection-status" style={{ "--tee": shade.color }}>
            <button type="button" className="collection-tee" onClick={nextShade}
                aria-label={`${shade.name} tee. Try the next colour`}>
                <HangingTee />
            </button>

            <div className="collection-copy">
                <div role={loading || status === "empty" ? "status" : "alert"}>
                    <p className="collection-label">
                        {loading && <span className="collection-dots" aria-hidden="true"><i /><i /><i /></span>}
                        {status === "offline" && <WifiOff size={18} aria-hidden="true" />}
                        {label}
                    </p>
                    <h1>{heading ?? <>Find your <em>shade.</em></>}</h1>
                    <p className="collection-description">{description}</p>
                </div>

                {loading && (
                    <div className="collection-palette" role="group" aria-label="Try a tee colour">
                        {shades.map(option => (
                            <button key={option.name} type="button"
                                className="collection-swatch"
                                style={{ "--shade": option.color }}
                                aria-label={option.name}
                                aria-pressed={option === shade}
                                onClick={() => setShade(option)}>
                                {option === shade && <Check size={18} aria-hidden="true" />}
                            </button>
                        ))}
                        <span>{shade.name}</span>
                    </div>
                )}

                {status !== "loading" && (
                    <div className="collection-actions">
                        <button type="button" className="button button--primary" onClick={onRetry}>
                            <RefreshCw size={16} aria-hidden="true" />
                            {status === "empty" ? "Check again" : "Try again"}
                        </button>
                        <a className="text-action" href="#customer-support">
                            Contact support <ArrowUpRight size={16} aria-hidden="true" />
                        </a>
                    </div>
                )}
            </div>
        </main>
    );
}

export default CollectionStatus;
