import api from "../../../shared/api/axiosClient";

export async function getWishlist() {
    const response = await api.get("/api/wishlist/");
    return response.data;
}

export async function addToWishlist(productId) {
    const response = await api.post("/api/wishlist/", {
        product: productId
    });

    return response.data;
}

export async function removeFromWishlist(wishlistId) {
    const response = await api.delete(
        `/api/wishlist/${wishlistId}/`
    );

    return response.data;
}