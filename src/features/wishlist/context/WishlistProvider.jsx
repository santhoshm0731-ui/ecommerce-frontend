import { useState, useEffect } from "react";
import WishlistContext from "./WishlistContext";
import { useAuth } from "../../auth/hooks/useAuth";

import {
    getWishlist,
    addToWishlist,
    removeFromWishlist
} from "../api/wishlistApi";

function WishlistProvider({ children }) {
    const { isAuthenticated, user } = useAuth();

    const [wishlistState, setWishlistState] = useState({
        owner: null,
        items: [],
        error: ""
    });
    const [processing, setProcessing] = useState(false);
    const [attempt, setAttempt] = useState(0);

    function retryWishlist() {
        setWishlistState({ owner: null, items: [], error: "" });
        setAttempt(value => value + 1);
    }
    const ownsWishlist = isAuthenticated && wishlistState.owner === user;
    const items = ownsWishlist ? wishlistState.items : [];
    const loading = isAuthenticated && !ownsWishlist;
    const error = ownsWishlist ? wishlistState.error : "";

    useEffect(() => {
        let ignore = false;

        if (!isAuthenticated) return () => {
            ignore = true;
        };

        async function loadWishlist() {
            try {
                const data = await getWishlist();
                const loadedItems = data.results ?? data;

                if (!Array.isArray(loadedItems)) {
                    throw new Error("Unexpected wishlist response.");
                }

                if (!ignore) {
                    setWishlistState({
                        owner: user,
                        items: loadedItems,
                        error: ""
                    });
                }
            } catch (err) {
                if (!ignore) {
                    setWishlistState({
                        owner: user,
                        items: [],
                        error: err
                    });
                }
            }
        }

        loadWishlist();

        return () => {
            ignore = true;
        };
    }, [isAuthenticated, user, attempt]);

    function getProductId(item) {
        return item.product && typeof item.product === "object"
            ? item.product.id
            : item.product;
    }

    function isWishlisted(productId) {
        return items.some(
            item => String(getProductId(item)) === String(productId)
        );
    }

    async function toggleWishlist(productId) {
        if (!isAuthenticated || loading || processing) return;

        setProcessing(true);

        try {
            const existingItem = items.find(
                item => String(getProductId(item)) === String(productId)
            );

            if (existingItem) {
                await removeFromWishlist(existingItem.id);

                setWishlistState(current => ({
                    owner: user,
                    items: current.owner === user
                        ? current.items.filter(item => item.id !== existingItem.id)
                        : [],
                    error: ""
                }));
            } else {
                const newItem = await addToWishlist(productId);

                setWishlistState(current => ({
                    owner: user,
                    items: current.owner === user
                        ? [...current.items, newItem]
                        : [newItem],
                    error: ""
                }));
            }
        } finally {
            setProcessing(false);
        }
    }

    return (
        <WishlistContext.Provider
            value={{
                items,
                loading,
                error,
                retryWishlist,
                processing,
                isWishlisted,
                toggleWishlist,
                wishlistCount: items.length
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
}

export default WishlistProvider;
