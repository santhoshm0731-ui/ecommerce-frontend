import api from "../../../shared/api/axiosClient";

export async function getProducts(
    page = 1,
    category = null,
    search = null,
    subcategory = null,
    subcategory_name = null,
    filters = {}
) {
    const response = await api.get("/api/products/", {
        params: {
            page,
            category,
            search,
            subcategory,
            subcategory_name,
            ... filters
        }
    });

    return response.data;
}

export async function getProductById(id) {
    const response = await api.get(`/api/products/${id}/`);
    return response.data;
}