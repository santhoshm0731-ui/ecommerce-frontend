import api from "../../../shared/api/axiosClient";

export async function getProducts(page = 1, category = null) {
    const params = { page };

    if (category !== null && category !== "") {
        params.category = category;
    }

    const response = await api.get("/api/products/", {
        params
    });

    return response.data;
}